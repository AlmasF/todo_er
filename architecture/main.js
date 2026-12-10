import { Sortable } from '@shopify/draggable';
import { HTMLContainer } from './entities/HTMLContainer.js';
import { List } from './entities/List.js';
import { LocalStorageInterface } from './entities/LocalStorageInterface.js';
import { setupTimeOfToday } from './utils/setupTimeOfToday.js';
import { startTimer } from './utils/startTimer.js';
import { addOneDayToDate } from './utils/addOneDayToDate.js';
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

// ---------------------- //

listContainer.container.addEventListener('click', (event) => {
  const taskRow = event.target.closest(`.${TASK_ELEMENT_EVENT_BIND_CLASS}`);
  const taskId = taskRow?.dataset.id;
  if (
    event.target.classList.contains(TASK_ELEMENT_INPUT_CLASS) ||
    event.target.classList.contains(TASK_ELEMENT_LABEL_CLASS) ||
    event.target.classList.contains(TASK_ELEMENT_SPAN_CLASS)
  ) {
    listEntity.toggleTask(taskId);
    listStorage.writeToLocalStorage(listEntity.readValues());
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
  const currentDate = document.getElementById(CURRENT_DAY_ID);
  const formData = new FormData(addTaskForm);
  const data = Object.fromEntries(formData.entries());
  const currentDateStartIndex =
    currentDate.innerText.search(/\d{2}\.\d{2}.\d{4}/);
  const currentDateInDateFormat = new Date(
    currentDate.innerText.substring(
      currentDateStartIndex,
      currentDateStartIndex + 10
    )
  );

  listEntity.addTask(data.task_text, data.priority);
  const day = daysListEntity
    ?.readValues()
    ?.find(
      (d) =>
        new Date(d.date).toLocaleDateString() ===
        currentDateInDateFormat.toLocaleDateString()
    );
  console.log(currentDateInDateFormat);

  day.list = listEntity.readValues();

  daysListEntity.setValues([...daysListEntity.readValues()]);
  listStorage.writeToLocalStorage(listEntity.readValues());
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
  listStorage.writeToLocalStorage(listEntity.readValues());
  listContainer.drawListOfTasks(listEntity.readValues());
  resetDialogState();
  confirmDialog.close();
});
confirmDialogNoButton.addEventListener('click', () => {
  resetDialogState();
  confirmDialog.close();
});

// Важно возвращать пустой массив иначе, потому что можно просто пропустить этот момент и все сломается
// список значений снова будет пустым
listEntity.setValues(listStorage.readFromLocalStorage() || []);
listContainer.drawListOfTasks(listEntity.readValues());
daysListEntity.setValues(dayStorage.readFromLocalStorage() || []);
listOfDaysContainer.drawListOfDays(daysListEntity.readValues());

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
  listStorage.writeToLocalStorage(listEntity.readValues());
});

// ----------------------------------- //

const listOfDaysHTML = document.getElementById(DAYS_LIST_ID);

listOfDaysHTML.addEventListener('click', (event) => {
  if (event.target?.id === ADD_DAY_BUTTON_ID) {
    const arrayLatestDate =
      daysListEntity.readValues()?.[daysListEntity.readValues().length - 1]
        ?.date;
    const latestDate = arrayLatestDate ? new Date(arrayLatestDate) : new Date();
    const day = new Day(addOneDayToDate(latestDate));
    daysListEntity.setValues([
      ...daysListEntity.readValues(),
      day.readValues(),
    ]);

    dayStorage.writeToLocalStorage(daysListEntity.readValues());
    listOfDaysContainer.drawListOfDays(daysListEntity.readValues());
    return;
  }

  const selectedDate = event.target.dataset.date;
  if (selectedDate) {
    document.getElementById(CURRENT_DAY_ID).innerText =
      `Выбранная дата: ${new Date(selectedDate).toLocaleDateString()}`;
  }
});
