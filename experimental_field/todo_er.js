// Just the whole logic and scenarios in one monolith file
// Let's try to build this little guy from the ground up
// So. We have a list of things we want to do
// and we have a list of days
// We can create more days
// We can create more tasks
// We can edit these tasks and then delete days
// But what's more important is that this is more of a calendar rather than
// manual date creation, am I right?
// Why not just give this program a possibility to just pick among the list of days
// And then we will be able to create memo that on this particular day
// There is a set of tasks to be done
// Each task has its own text, priority and an order
// An infinite amount of tasks (virtually). Actually has an upper bound with
// 50 let it be
// Days... days... days... let the user pick the date himself? we need a calendar
// better use the built in
// So.. better think it through something like
// ============================= //
// PICK A DATE: DATEPICKER => PICKED DATE => ENTER YOUR FIRST TASK => WRITE THAT DOWN
// => DISPLAY THE DATE AND A TASK => COOL, DO NEXT

function displayOfferToPickdate() {
  console.log('pick a date');
}

function readTheDatePicked() {
  console.log('waiting for an input');
}

function saveTheDatePicked(date) {
  global_date_variable = date;
}

function displayOfferToEnterTask() {
  if (!global_date_variable) {
    throw new Error('No date was picked');
  }

  dayToWriteTaskInto = findDayAmongTheMappedTaskLists();

  writeNewTaskIntoDay(dayToWriteTaskInto);
  saveDayToTheMappedTaskLists();
}

// DATA STRUCTURE WOULD BE SOMETHING LIKE:
/*
 TASKS_MAP = {
        Date: [
            {
                priority: 2,
                text: 'Buy a bread',
                order: 2,
                id: 1
            },
            {
                priority: 1,
                text: 'Do the job',
                order: 1,
                id: 2
            },
            {
                priority: 2,
                text: 'Go to work',
                order: 0,
                id: 3
            },
            {
                priority: 0,
                text: 'Make yourself a coffee',
                order: 2,
                id: 4
            },
        ]
    }
*/

// I add more Dates, add more tasks, edit tasks, edit days, write them down, display them
// Create, Update, Read, Delete
// I need CRUD

const tasksMap = {};
function createDate(date, task) {
  // Always needs at least one task to create a date record
  // So that we don't spam it with all of that
  if (tasksMap[date]) {
    throw new Error('Such date already exists');
  }

  tasksMap[date] = [task];
}

function updateTask(date, taskId, taskValue) {
  // Do I just simply rewrite the whole object
  // or I write specific methods which can update specific tasks...
  // don't know. Feels too simple
  // reassigning the whole value for let's say changing one specific date
  // which would most likely be needed the most
  // not so needed actually in that sense
  if (!tasksMap[date]) {
    throw new Error('No such date');
  }

  const task = tasksMap[date].find((t) => t.id === taskId);

  if (!task) {
    throw new Error('No such task id');
  }

  task = taskValue;
}
