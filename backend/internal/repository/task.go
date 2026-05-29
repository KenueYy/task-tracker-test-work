package repository

import (
	"task-tracker/internal/model"

	"gorm.io/gorm"
)

type TaskRepo struct {
	db *gorm.DB
}

func NewTaskRepo(db *gorm.DB) *TaskRepo {
	return &TaskRepo{db: db}
}

func (r *TaskRepo) Create(input model.CreateTaskInput) (model.TaskWithAssignee, error) {
	task := model.Task{
		Title:       input.Title,
		Description: input.Description,
		Status:      model.StatusNew,
		Requester:   input.Requester,
		AssigneeID:  input.AssigneeID,
	}
	if err := r.db.Create(&task).Error; err != nil {
		return model.TaskWithAssignee{}, err
	}
	t, _, err := r.findWithAssignee(task.ID)
	return t, err
}

func (r *TaskRepo) GetByID(id int) (model.TaskWithAssignee, bool, error) {
	t, found, err := r.findWithAssignee(id)
	if err != nil {
		return model.TaskWithAssignee{}, false, err
	}
	return t, found, nil
}

func (r *TaskRepo) List(status *model.TaskStatus) ([]model.TaskWithAssignee, error) {
	q := r.db.Model(&model.Task{}).
		Select("tasks.*, users.name as assignee_name").
		Joins("LEFT JOIN users ON users.id = tasks.assignee_id")

	if status != nil && *status != "" {
		q = q.Where("tasks.status = ?", *status)
	}

	var tasks []model.TaskWithAssignee
	err := q.Order("tasks.created_at DESC").Find(&tasks).Error
	return tasks, err
}

func (r *TaskRepo) Update(id int, input model.UpdateTaskInput) (model.TaskWithAssignee, bool, error) {
	exist, err := r.Exists(id)
	if err != nil || !exist {
		return model.TaskWithAssignee{}, false, err
	}

	updates := map[string]any{}
	if input.Status != nil {
		updates["status"] = *input.Status
	}
	if input.AssigneeID != nil {
		updates["assignee_id"] = *input.AssigneeID
	}

	if len(updates) > 0 {
		if err := r.db.Model(&model.Task{}).Where("id = ?", id).Updates(updates).Error; err != nil {
			return model.TaskWithAssignee{}, false, err
		}
	}

	return r.findWithAssignee(id)
}

func (r *TaskRepo) Delete(id int) error {
	res := r.db.Delete(&model.Task{}, id)
	if res.RowsAffected == 0 {
		return gorm.ErrRecordNotFound
	}
	return res.Error
}

func (r *TaskRepo) Exists(id int) (bool, error) {
	var count int64
	err := r.db.Model(&model.Task{}).Where("id = ?", id).Count(&count).Error
	return count > 0, err
}

func (r *TaskRepo) findWithAssignee(id int) (model.TaskWithAssignee, bool, error) {
	var t model.TaskWithAssignee
	err := r.db.Model(&model.Task{}).
		Select("tasks.*, users.name as assignee_name").
		Joins("LEFT JOIN users ON users.id = tasks.assignee_id").
		Where("tasks.id = ?", id).
		First(&t).Error
	if err != nil {
		if err == gorm.ErrRecordNotFound {
			return model.TaskWithAssignee{}, false, nil
		}
		return model.TaskWithAssignee{}, false, err
	}
	return t, true, nil
}
