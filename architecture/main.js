import { Sortable } from '@shopify/draggable';
import { HTMLContainer } from './entities/HTMLContainer.js';
import { List } from './entities/List.js';
import { LocalStorageInterface } from './entities/LocalStorageInterface.js';
import { setupTimeOfToday } from './utils/setupTimeOfToday.js';
import { startTimer } from './utils/startTimer.js';
import {
  addOneDayToDate,
  dateFromLocalKey,
  localDateKey,
} from './utils/addOneDayToDate.js';
import {
  ADD_TASK_FORM_ID,
  ADD_TASK_TEXT_FIELD_ID,
  CONFIRM_DELETE_DIALOG_CLOSE_BUTTON_ID,
  CONFIRM_DELETE_DIALOG_ID,
  CONFIRM_DELETE_DIALOG_NO_BUTTON_ID,
  CONFIRM_DELETE_DIALOG_TASK_TEXT_PARAGRAPH_ID,
  CONFIRM_DELETE_DIALOG_YES_BUTTON_ID,
  STORAGE_DAY_KEY,
  STORAGE_LIST_KEY,
  TASK_CONTAINER_ID,
  TASK_ELEMENT_DELETE_CLASS,
  TASK_ELEMENT_EVENT_BIND_CLASS,
  TASK_ELEMENT_INPUT_CLASS,
  TASK_ELEMENT_LABEL_CLASS,
  TASK_ELEMENT_SHOPIFY_BIND_CLASS,
  TASK_ELEMENT_SHOPIFY_DRAG_CLASS,
  TASK_ELEMENT_SPAN_CLASS,
  ADD_DAY_BUTTON_ID,
  DAYS_LIST_ID,
  CURRENT_DAY_ID,
  DATE_PICKER_ID,
} from './utils/constants.js';
import { MainContainer } from './entities/MainContainer.js';
import { Day } from './entities/Day.js';
import { DaysList } from './entities/DaysList.js';

const listEntity = new List();
const listStorage = new LocalStorageInterface(STORAGE_LIST_KEY);

const mainContainer = new MainContainer();
mainContainer.mountMainTag();
const listContainer = new HTMLContainer(TASK_CONTAINER_ID);

// ------------------------- //
const listOfDaysContainer = new HTMLContainer(DAYS_LIST_ID);
const daysListEntity = new DaysList();
const dayStorage = new LocalStorageInterface(STORAGE_DAY_KEY);
// ------------------------- //

const addTaskForm = document.getElementById(ADD_TASK_FORM_ID);
const inputTextField = document.getElementById(ADD_TASK_TEXT_FIELD_ID);
const datePicker = document.getElementById(DATE_PICKER_ID);

const confirmDialog = document.getElementById(CONFIRM_DELETE_DIALOG_ID);
const confirmDialogCloseButton = document.getElementById(
  CONFIRM_DELETE_DIALOG_CLOSE_BUTTON_ID
);
const confirmDialogYesButton = document.getElementById(
  CONFIRM_DELETE_DIALOG_YES_BUTTON_ID
);
const confirmDialogNoButton = document.getElementById(
  CONFIRM_DELETE_DIALOG_NO_BUTTON_ID
);
const confirmDialogTextParagraph = document.getElementById(
  CONFIRM_DELETE_DIALOG_TASK_TEXT_PARAGRAPH_ID
);

const storedDays = dayStorage.readFromLocalStorage();
const legacyTasks = listStorage.readFromLocalStorage();
const days = [];

for (const storedDay of storedDays) {
  const date = /^\d{4}-\d{2}-\d{2}$/.test(storedDay.date)
    ? storedDay.date
    : localDateKey(new Date(storedDay.date));
  const existingDay = days.find((day) => day.date === date);
  const tasks = Array.isArray(storedDay.list) ? storedDay.list : [];
  if (existingDay) {
    existingDay.list.push(...tasks);
  } else {
    days.push({ date, list: tasks });
  }
}

let selectedDate = localDateKey(new Date());
let today = days.find((day) => day.date === selectedDate);
if (!today) {
  today = new Day(selectedDate).readValues();
  days.push(today);
}
for (const task of legacyTasks) {
  if (!today.list.some((existingTask) => existingTask.id === task.id)) {
    today.list.push(task);
  }
}
let migrateLegacyTasks = legacyTasks.length > 0;
days.sort((a, b) => a.date.localeCompare(b.date));
daysListEntity.setValues(days);

function saveDays() {
  if (!dayStorage.writeToLocalStorage(daysListEntity.readValues())) {
    alert('Не удалось сохранить задачи. Проверьте доступность хранилища браузера.');
    return;
  }
  if (migrateLegacyTasks) {
    listStorage.clear();
    migrateLegacyTasks = false;
  }
}

function selectDay(date) {
  let day = daysListEntity.readValues().find((item) => item.date === date);
  if (!day) {
    day = new Day(date).readValues();
    daysListEntity.readValues().push(day);
    daysListEntity.readValues().sort((a, b) => a.date.localeCompare(b.date));
    saveDays();
  }
  selectedDate = date;
  listEntity.setValues(day.list);
  datePicker.value = date;
  document.getElementById(CURRENT_DAY_ID).innerText =
    `Выбранная дата: ${dateFromLocalKey(date).toLocaleDateString('ru-RU')}`;
  listOfDaysContainer.drawListOfDays(daysListEntity.readValues(), selectedDate);
  listContainer.drawListOfTasks(listEntity.readValues());
}

saveDays();
selectDay(selectedDate);

listContainer.container.addEventListener('click', (event) => {
  const taskRow = event.target.closest(`.${TASK_ELEMENT_EVENT_BIND_CLASS}`);
  const taskId = taskRow?.dataset.id;
  if (
    event.target.classList.contains(TASK_ELEMENT_INPUT_CLASS) ||
    event.target.classList.contains(TASK_ELEMENT_LABEL_CLASS) ||
    event.target.classList.contains(TASK_ELEMENT_SPAN_CLASS)
  ) {
    listEntity.toggleTask(taskId);
    saveDays();
    listContainer.drawListOfTasks(listEntity.readValues());
  } else if (event.target.classList.contains(TASK_ELEMENT_DELETE_CLASS)) {
    const taskText = taskRow.children?.[0]?.children?.[1]?.innerText;
    const taskMark = taskRow.children?.[1]?.innerText;
    const textNode = document.createTextNode(`${taskText} - ${taskMark}`);
    confirmDialog.showModal();
    confirmDialog.setAttribute('data-id', taskId);
    confirmDialogTextParagraph.appendChild(textNode);
  }
});

addTaskForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const formData = new FormData(addTaskForm);
  const data = Object.fromEntries(formData.entries());

  listEntity.addTask(data.task_text, data.priority);
  saveDays();
  listContainer.drawListOfTasks(listEntity.readValues());
  inputTextField.value = '';
});

//--------------------------//

function resetDialogState() {
  confirmDialog.setAttribute('data-id', null);
  confirmDialogTextParagraph.innerHTML = '';
}
confirmDialogCloseButton.addEventListener('click', () => {
  resetDialogState();
  confirmDialog.close();
});
confirmDialogYesButton.addEventListener('click', () => {
  const taskId = confirmDialog?.dataset.id;
  listEntity.deleteTaskById(taskId);
  saveDays();
  listContainer.drawListOfTasks(listEntity.readValues());
  resetDialogState();
  confirmDialog.close();
});
confirmDialogNoButton.addEventListener('click', () => {
  resetDialogState();
  confirmDialog.close();
});

setupTimeOfToday();
startTimer();
const containers = document.querySelectorAll(`#${TASK_CONTAINER_ID}`);
const sortable = new Sortable(containers, {
  draggable: `.${TASK_ELEMENT_SHOPIFY_BIND_CLASS}`,
  handle: `.${TASK_ELEMENT_SHOPIFY_DRAG_CLASS}`,
  mirror: {
    constrainDimensions: true,
  },
});

sortable.on('sortable:stop', (event) => {
  listEntity.moveArrayItemInPlace(event?.oldIndex, event?.newIndex);
  saveDays();
});

// ----------------------------------- //

const listOfDaysHTML = document.getElementById(DAYS_LIST_ID);

listOfDaysHTML.addEventListener('click', (event) => {
  if (event.target?.id === ADD_DAY_BUTTON_ID) {
    const latestDate = daysListEntity.readValues().at(-1).date;
    selectDay(localDateKey(addOneDayToDate(dateFromLocalKey(latestDate))));
    return;
  }

  const selectedDate = event.target.dataset.date;
  if (selectedDate) {
    selectDay(selectedDate);
  }
});

datePicker.addEventListener('change', () => {
  if (datePicker.value && datePicker.checkValidity()) {
    selectDay(datePicker.value);
  }
});
