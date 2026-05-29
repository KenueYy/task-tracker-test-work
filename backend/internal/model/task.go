package model

import "time"

type TaskStatus string

const (
	StatusNew        TaskStatus = "new"
	StatusInProgress TaskStatus = "in_progress"
	StatusDone       TaskStatus = "done"
	StatusCancelled  TaskStatus = "cancelled"
)

var ValidStatuses = map[TaskStatus]bool{
	StatusNew:        true,
	StatusInProgress: true,
	StatusDone:       true,
	StatusCancelled:  true,
}

type Task struct {
	ID          int        `json:"id" gorm:"primaryKey"`
	Title       string     `json:"title" gorm:"not null"`
	Description string     `json:"description" gorm:"default:''"`
	Status      TaskStatus `json:"status" gorm:"default:new;index"`
	Requester   string     `json:"requester" gorm:"not null"`
	AssigneeID  *int       `json:"assignee_id"`
	Assignee    *User      `json:"-" gorm:"foreignKey:AssigneeID;constraint:OnDelete:SET NULL"`
	CreatedAt   time.Time  `json:"created_at"`
	UpdatedAt   time.Time  `json:"updated_at"`
}

type TaskWithAssignee struct {
	Task
	AssigneeName *string `json:"assignee_name" gorm:"->"`
}

type CreateTaskInput struct {
	Title       string `json:"title" binding:"required"`
	Description string `json:"description"`
	Requester   string `json:"requester" binding:"required"`
	AssigneeID  *int   `json:"assignee_id"`
}

type UpdateTaskInput struct {
	Status     *TaskStatus `json:"status"`
	AssigneeID *int        `json:"assignee_id"`
}
