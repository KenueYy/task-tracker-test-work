package service

import (
	"errors"

	"task-tracker/internal/model"
	"task-tracker/internal/repository"

	"gorm.io/gorm"
)

var (
	ErrTaskNotFound     = errors.New("task not found")
	ErrAssigneeNotFound = errors.New("assignee not found")
	ErrInvalidStatus    = errors.New("invalid status")
	ErrEmptyTitle       = errors.New("title is required")
	ErrEmptyRequester   = errors.New("requester is required")
)

type TaskService struct {
	taskRepo *repository.TaskRepo
	userRepo *repository.UserRepo
}

func NewTaskService(taskRepo *repository.TaskRepo, userRepo *repository.UserRepo) *TaskService {
	return &TaskService{taskRepo: taskRepo, userRepo: userRepo}
}

func (s *TaskService) Create(input model.CreateTaskInput) (model.TaskWithAssignee, error) {
	if input.Title == "" {
		return model.TaskWithAssignee{}, ErrEmptyTitle
	}
	if input.Requester == "" {
		return model.TaskWithAssignee{}, ErrEmptyRequester
	}
	if input.AssigneeID != nil {
		exists, err := s.userRepo.Exists(*input.AssigneeID)
		if err != nil {
			return model.TaskWithAssignee{}, err
		}
		if !exists {
			return model.TaskWithAssignee{}, ErrAssigneeNotFound
		}
	}
	return s.taskRepo.Create(input)
}

func (s *TaskService) GetByID(id int) (model.TaskWithAssignee, error) {
	t, found, err := s.taskRepo.GetByID(id)
	if err != nil {
		return model.TaskWithAssignee{}, err
	}
	if !found {
		return model.TaskWithAssignee{}, ErrTaskNotFound
	}
	return t, nil
}

func (s *TaskService) List(status *model.TaskStatus) ([]model.TaskWithAssignee, error) {
	if status != nil && *status != "" {
		if !model.ValidStatuses[*status] {
			return nil, ErrInvalidStatus
		}
	}
	return s.taskRepo.List(status)
}

func (s *TaskService) Update(id int, input model.UpdateTaskInput) (model.TaskWithAssignee, error) {
	if input.Status != nil && !model.ValidStatuses[*input.Status] {
		return model.TaskWithAssignee{}, ErrInvalidStatus
	}
	if input.AssigneeID != nil {
		exists, err := s.userRepo.Exists(*input.AssigneeID)
		if err != nil {
			return model.TaskWithAssignee{}, err
		}
		if !exists {
			return model.TaskWithAssignee{}, ErrAssigneeNotFound
		}
	}
	task, found, err := s.taskRepo.Update(id, input)
	if err != nil {
		return model.TaskWithAssignee{}, err
	}
	if !found {
		return model.TaskWithAssignee{}, ErrTaskNotFound
	}
	return task, nil
}

func (s *TaskService) Delete(id int) error {
	err := s.taskRepo.Delete(id)
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return ErrTaskNotFound
		}
		return err
	}
	return nil
}
