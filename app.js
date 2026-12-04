'use strict';

const form = document.querySelector('#task-form');
const title = document.querySelector('#task-title');
const description = document.querySelector('#task-description');
const category = document.querySelector('#task-category');
const submit = document.querySelector('#task-submit');
const cancel = document.querySelector('#cancel-edit');
const list = document.querySelector('#task-list');
const status = document.querySelector('#status-message');

const categoryForm = document.querySelector('#category-form');
const categoryName = document.querySelector('#category-name');
const categoryList = document.querySelector('#category-list');

const filterCategory = document.querySelector('#filter-category');
const filterStatus = document.querySelector('#filter-status');

let config;
let editingId = null;
let busy = false;

function message(text, error = false) {
    status.textContent = text;
    status.classList.toggle('error', error);
}

async function request(table, query = '', method = 'GET', body) {
    const response = await fetch(
        `${config.supabaseUrl}/rest/v1/${table}${query}`,
        {
            method,
            headers: {
                apikey: config.supabasePublishableKey,
                'Content-Type': 'application/json',
                Prefer: 'return=representation'
            },
            ...(body !== undefined
                ? { body: JSON.stringify(body) }
                : {})
        }
    );

    if (!response.ok) {
        throw new Error(
            `Database error (${response.status}): ${await response.text()}`
        );
    }

    const text = await response.text();
    return text ? JSON.parse(text) : null;
}

function resetForm() {
    editingId = null;
    form.reset();
    submit.textContent = 'Add Task';
    cancel.hidden = true;
}

function makeElement(tag, className, text) {
    const el = document.createElement(tag);
    el.className = className;
    el.textContent = text;
    return el;
}

function button(className, text, handler) {
    const el = makeElement('button', className, text);
    el.type = 'button';
    el.addEventListener('click', handler);
    return el;
}

async function perform(action, success) {
    if (busy || !config) return;

    busy = true;
    submit.disabled = true;

    try {
        await action();
        if (success) message(success);
    } catch (error) {
        message(error.message, true);
    } finally {
        busy = false;
        submit.disabled = false;
    }
}

async function loadCategories() {
    const categories = await request(
        'categories',
        '?select=*&order=id.asc'
    );

    const selectedCategory = category.value;
    const selectedFilter = filterCategory.value;

    category.replaceChildren(
        new Option('Select a category', '')
    );

    filterCategory.replaceChildren(
        new Option('All Categories', '')
    );

    categoryList.replaceChildren();

    for (const item of categories) {
        category.add(new Option(item.name, item.id));
        filterCategory.add(new Option(item.name, item.id));

        categoryList.append(
            makeElement('p', 'category-item', item.name)
        );
    }

    category.value = selectedCategory;
    filterCategory.value = selectedFilter;
}

categoryForm.addEventListener('submit', event => {
    event.preventDefault();

    const name = categoryName.value.trim();

    if (!name) {
        message('Please enter a category name.', true);
        return;
    }

    perform(async () => {
        await request('categories', '', 'POST', { name });
        categoryForm.reset();
        await loadCategories();
    }, 'Category added successfully.');
});

async function loadTasks() {
    let query = '?select=*,categories(name)&order=id.asc';

    if (filterCategory.value) {
        query += `&category_id=eq.${filterCategory.value}`;
    }

    if (filterStatus.value !== '') {
        query += `&completed=eq.${filterStatus.value}`;
    }

    const tasks = await request('tasks', query);

    list.replaceChildren();

    if (!tasks.length) {
        list.append(
            makeElement('p', 'empty', 'No tasks found.')
        );
    }

    for (const task of tasks) {
        const item = document.createElement('article');
        item.className = 'task-item';
        item.dataset.id = String(task.id);

        item.append(
            makeElement('h3', 'task-title', task.title),

            makeElement(
                'p',
                'task-description',
                task.description ?? ''
            ),

            makeElement(
                'p',
                'task-category',
                `Category: ${task.categories?.name ?? 'Unknown'}`
            ),

            makeElement(
                'p',
                'task-status',
                task.completed ? 'Completed' : 'Incomplete'
            )
        );

        const actions = document.createElement('div');
        actions.className = 'actions';

        actions.append(
            button('edit-task', 'Edit', () =>
                perform(async () => {
                    const [record] = await request(
                        'tasks',
                        `?id=eq.${task.id}&select=*`
                    );

                    if (!record) {
                        throw new Error('Task not found.');
                    }

                    editingId = record.id;
                    title.value = record.title;
                    description.value = record.description ?? '';
                    category.value = String(record.category_id);

                    submit.textContent = 'Save Changes';
                    cancel.hidden = false;
                    title.focus();

                }, 'Editing task.')
            ),

            button(
                'toggle-task',
                task.completed ? 'Mark Incomplete' : 'Mark Complete',
                () => perform(async () => {
                    await request(
                        'tasks',
                        `?id=eq.${task.id}`,
                        'PATCH',
                        { completed: !task.completed }
                    );

                    await loadTasks();

                }, 'Task status updated.')
            ),

            button('delete-task', 'Delete', () =>
                perform(async () => {

                    if (!confirm('Delete this task?')) return;

                    await request(
                        'tasks',
                        `?id=eq.${task.id}`,
                        'DELETE'
                    );

                    if (editingId === task.id) {
                        resetForm();
                    }

                    await loadTasks();
                    message('Task deleted.');

                })
            )
        );

        item.append(actions);
        list.append(item);
    }
}

form.addEventListener('submit', event => {
    event.preventDefault();

    const value = title.value.trim();

    if (!value) {
        message('Please enter a task title.', true);
        return;
    }

    if (!category.value) {
        message('Please select a category.', true);
        return;
    }

    const task = {
        title: value,
        description: description.value.trim(),
        category_id: Number(category.value)
    };

    const isEditing = editingId !== null;

    perform(async () => {

        if (isEditing) {
            await request(
                'tasks',
                `?id=eq.${editingId}`,
                'PATCH',
                task
            );
        } else {
            await request(
                'tasks',
                '',
                'POST',
                { ...task, completed: false }
            );
        }

        resetForm();
        await loadTasks();

    }, isEditing ? 'Task updated.' : 'Task added.');
});

filterCategory.addEventListener('change', () => {
    perform(loadTasks);
});

filterStatus.addEventListener('change', () => {
    perform(loadTasks);
});

cancel.addEventListener('click', () => {
    if (!busy) resetForm();
});

(async () => {
    submit.disabled = true;

    try {
        const response = await fetch('config.json');

        if (!response.ok) {
            throw new Error('Unable to load configuration.');
        }

        config = await response.json();

        await loadCategories();
        await loadTasks();

        message('Application loaded successfully.');

        submit.disabled = false;

    } catch (error) {
        message(error.message, true);
    }
})();