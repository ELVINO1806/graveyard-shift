// store.js — task CRUD + localStorage persistence + first-run seeding
// Only this module touches localStorage (storage keys defined here).
// Exports: loadTasks, saveTasks, addTask, updateTask, completeTask, deleteTask, seedTasks, list

export const STORAGE_KEY_TASKS  = 'graveyard-shift.tasks.v1';
export const STORAGE_KEY_SEEDED = 'graveyard-shift.seeded.v1';

// Stub — full implementation in Task 3
export function loadTasks() { return []; }
export function saveTasks(_tasks) {}
export function list() { return loadTasks(); }
export function addTask(_fields) { return []; }
export function updateTask(_id, _patch) { return []; }
export function completeTask(_id) { return []; }
export function deleteTask(_id) { return []; }
export function seedTasks(_now) { return []; }
