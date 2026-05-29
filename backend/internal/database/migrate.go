package database

import (
	"task-tracker/internal/model"

	"gorm.io/gorm"
)

func RunMigrations(db *gorm.DB) error {
	if err := db.AutoMigrate(&model.User{}, &model.Task{}); err != nil {
		return err
	}

	var count int64
	db.Model(&model.User{}).Count(&count)
	if count == 0 {
		users := []model.User{
			{Name: "Иван Петров", Email: "ivan@example.com"},
			{Name: "Мария Смирнова", Email: "maria@example.com"},
			{Name: "Алексей Иванов", Email: "alex@example.com"},
			{Name: "Елена Кузнецова", Email: "elena@example.com"},
		}
		db.Create(&users)
	}

	return nil
}
