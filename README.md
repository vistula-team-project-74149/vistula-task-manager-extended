# Advanced Task Manager

## Student Information

- Student ID: 74149
- Course: Team Project – IT
- Version: 2.0.0

## Live Application

https://vistula-team-project-74149.github.io/vistula-task-manager-extended/

## Project Description

An advanced Task Manager application built using HTML,
CSS, JavaScript, GitHub Pages and Supabase.

## Features

- Create, edit and delete tasks
- Mark tasks as completed or incomplete
- Create and display categories
- Assign categories to tasks
- Filter tasks by category and completion status
- Dynamic task statistics
- Persistent database storage

## Database Structure

### Categories

- id: BIGINT, Primary Key
- name: TEXT, Required

### Tasks

- id: BIGINT, Primary Key
- title: TEXT, Required
- description: TEXT
- completed: BOOLEAN, Default false
- category_id: BIGINT, Foreign Key

## Database Relationship

The categories and tasks tables have a one-to-many
relationship. Each task belongs to one category,
and each category can contain multiple tasks.

The category_id foreign key references categories.id.

## REST API Examples

- GET /categories?select=*
- POST /categories
- GET /tasks?select=*,categories(name)
- GET /tasks?category_id=eq.1
- GET /tasks?completed=eq.false
- PATCH /tasks?id=eq.1

## Security

Row Level Security is enabled for both tables.
The application uses a public Supabase publishable key.

## Application Information

https://vistula-team-project-74149.github.io/vistula-task-manager-extended/info.json

## Statistics Page

https://vistula-team-project-74149.github.io/vistula-task-manager-extended/statistics.html

Statistics page implemented by student 73841.

## Team Collaboration

Incoming merged Pull Request:

https://github.com/vistula-team-project-74149/vistula-task-manager-extended/pull/1

Outgoing merged Pull Request:

https://github.com/vistula-team-project-73841/vistula-task-manager-extended/pull/1
