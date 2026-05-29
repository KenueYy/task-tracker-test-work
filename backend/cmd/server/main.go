package main

import (
	"log"
	"os"

	"task-tracker/internal/database"
	"task-tracker/internal/handler"
	"task-tracker/internal/middleware"
	"task-tracker/internal/repository"
	"task-tracker/internal/service"

	"github.com/gin-gonic/gin"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"
)

func main() {
	dsn := getEnv("DATABASE_URL", "postgres://tasktracker:tasktracker@localhost:5432/tasktracker?sslmode=disable")
	port := getEnv("PORT", "8080")

	db, err := gorm.Open(postgres.Open(dsn), &gorm.Config{
		Logger: logger.Default.LogMode(logger.Info),
	})
	if err != nil {
		log.Fatalf("Failed to connect to database: %v", err)
	}
	log.Println("Connected to PostgreSQL")

	if err := database.RunMigrations(db); err != nil {
		log.Fatalf("Migration error: %v", err)
	}
	log.Println("Migrations applied successfully")

	userRepo := repository.NewUserRepo(db)
	taskRepo := repository.NewTaskRepo(db)

	userSvc := service.NewUserService(userRepo)
	taskSvc := service.NewTaskService(taskRepo, userRepo)

	userH := handler.NewUserHandler(userSvc)
	taskH := handler.NewTaskHandler(taskSvc)

	r := gin.Default()
	r.Use(middleware.CORS())

	r.GET("/api/health", func(c *gin.Context) {
		c.JSON(200, gin.H{"status": "ok"})
	})
	r.GET("/api/users", userH.GetAll)

	r.POST("/api/tasks", taskH.Create)
	r.GET("/api/tasks", taskH.List)
	r.GET("/api/tasks/:task_id", taskH.GetByID)
	r.PUT("/api/tasks/:task_id", taskH.Update)
	r.DELETE("/api/tasks/:task_id", taskH.Delete)

	log.Printf("Server starting on :%s", port)
	if err := r.Run(":" + port); err != nil {
		log.Fatalf("Server failed: %v", err)
	}
}

func getEnv(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}
