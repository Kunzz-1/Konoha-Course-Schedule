// Defaults & Globals

const DEFAULT_ROOMS = Array.from({ length: 135 }, (_, i) => ({
  name: `Room ${String.fromCharCode(65 + (i % 26))}${Math.floor(i / 26) + 1}`,
  capacity: 30 + Math.floor(Math.random() * 471), // capacities between 30 and 300
}));

const DEFAULT_COURSES = Array.from({ length: 2400 }, (_, i) => ({
  name: `Course ${i + 1}`,
  hours: 1 + (i % 4), // hours between 1 and 4
  enrollees: 10 + Math.floor(Math.random() * 291), // enrollees between 10 and 300
}));

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const START_HOUR = 9;
const END_HOUR = 18;
const HOURS_PER_DAY = END_HOUR - START_HOUR; // 9 slots

// UI State (loaded from localStorage or defaults)
let rooms = [];
let courses = [];
let courseColorMap = {};
let selectedDayIdx = 0; // 0 = Mon, 1 = Tue etc.
// Distinct palette
const PALETTE = [
  "#99ccff",
  "#ff9999",
  "#99ff99",
  "#ffcc99",
  "#c299ff",
  "#ffff99",
  "#ffb3e6",
  "#80d4ff",
  "#ffd699",
  "#a3e7d8",
  "#f7a6ff",
  "#a1cfff",
];

// Persistence & Bootstraps
function loadData(fromDefaults = false) {
  if (fromDefaults) {
    rooms = [...DEFAULT_ROOMS];
    courses = [...DEFAULT_COURSES];
  } else {
    const r = localStorage.getItem("rooms");
    const c = localStorage.getItem("courses");
    rooms = r ? JSON.parse(r) : [...DEFAULT_ROOMS];
    courses = c ? JSON.parse(c) : [...DEFAULT_COURSES];
  }
  renderRoomsUI();
  renderCoursesUI();
  assignCourseColors();
}

function saveData() {
  localStorage.setItem("rooms", JSON.stringify(rooms));
  localStorage.setItem("courses", JSON.stringify(courses));
}

function clearStorage() {
  localStorage.removeItem("rooms");
  localStorage.removeItem("courses");
}

// UI: Rooms & Courses

function renderRoomsUI(page = 0) {
  const box = document.getElementById("roomsList");
  box.innerHTML = "";
  const pageSize = 20;
  const startIdx = page * pageSize;
  const endIdx = Math.min(rooms.length, startIdx + pageSize);
  for (let idx = startIdx; idx < endIdx; idx++) {
    const r = rooms[idx];
    const row = document.createElement("div");
    row.className = "item rooms";
    row.innerHTML = `
      <div class="stack">
        <label>Room Name</label>
        <input type="text" value="${r.name}" data-kind="room" data-field="name" data-idx="${idx}">
      </div>
      <div class="stack">
        <label>Capacity</label>
        <input type="number" min="1" value="${r.capacity}" data-kind="room" data-field="capacity" data-idx="${idx}">
      </div>
      <div class="stack">
        <label>&nbsp;</label>
        <button class="danger" type="button" data-action="remove-room" data-idx="${idx}">Remove</button>
      </div>
    `;
    box.appendChild(row);
  }
  renderRoomsPagination(page, pageSize);
}

function renderRoomsPagination(page, pageSize) {
  const box = document.getElementById("roomsList");
  const totalPages = Math.ceil(rooms.length / pageSize);
  if (totalPages <= 1) return;
  const nav = document.createElement("div");
  nav.className = "pagination";

  // Calculate start and end page for pagination
  let start = Math.max(0, page - 1);
  let end = Math.min(totalPages - 1, page + 1);

  // Adjust if at the start or end
  if (page === 0) end = Math.min(2, totalPages - 1);
  if (page === totalPages - 1) start = Math.max(0, totalPages - 3);

  for (let i = start; i <= end; i++) {
    const btn = document.createElement("button");
    btn.textContent = i + 1;
    btn.disabled = i === page;
    btn.addEventListener("click", () => renderRoomsUI(i));
    nav.appendChild(btn);
  }
  box.appendChild(nav);
}

function renderCoursesUI(page = 0) {
  const box = document.getElementById("coursesList");
  box.innerHTML = "";
  const pageSize = 20;
  const startIdx = page * pageSize;
  const endIdx = Math.min(courses.length, startIdx + pageSize);
  for (let idx = startIdx; idx < endIdx; idx++) {
    const c = courses[idx];
    const row = document.createElement("div");
    row.className = "item";
    row.innerHTML = `
      <div class="stack">
        <label>Course Name</label>
        <input type="text" value="${c.name}" data-kind="course" data-field="name" data-idx="${idx}">
      </div>
      <div class="stack">
        <label>Hours / Week</label>
        <input type="number" min="1" value="${c.hours}" data-kind="course" data-field="hours" data-idx="${idx}">
      </div>
      <div class="stack">
        <label>Enrollees</label>
        <input type="number" min="1" value="${c.enrollees}" data-kind="course" data-field="enrollees" data-idx="${idx}">
      </div>
      <div class="stack">
        <label>&nbsp;</label>
        <button class="danger" type="button" data-action="remove-course" data-idx="${idx}">Remove</button>
      </div>
    `;
    box.appendChild(row);
  }
  renderCoursesPagination(page, pageSize);
}

function renderCoursesPagination(page, pageSize) {
  const box = document.getElementById("coursesList");
  const totalPages = Math.ceil(courses.length / pageSize);
  if (totalPages <= 1) return;
  const nav = document.createElement("div");
  nav.className = "pagination";

  // Calculate start and end page for pagination
  let start = Math.max(0, page - 1);
  let end = Math.min(totalPages - 1, page + 1);

  // Adjust if at the start or end
  if (page === 0) end = Math.min(2, totalPages - 1);
  if (page === totalPages - 1) start = Math.max(0, totalPages - 3);

  for (let i = start; i <= end; i++) {
    const btn = document.createElement("button");
    btn.textContent = i + 1;
    btn.disabled = i === page;
    btn.addEventListener("click", () => renderCoursesUI(i));
    nav.appendChild(btn);
  }
  box.appendChild(nav);
}
// UI: Event listeners
document.addEventListener("input", (e) => {
  const el = e.target;
  const kind = el.getAttribute("data-kind");
  const field = el.getAttribute("data-field");
  const idx = Number(el.getAttribute("data-idx"));
  if (!kind || field === null || Number.isNaN(idx)) return;

  if (kind === "room") {
    if (field === "name") rooms[idx].name = el.value.trim();
    if (field === "capacity")
      rooms[idx].capacity = Math.max(1, parseInt(el.value || "1", 10));
    saveData();
  }
  if (kind === "course") {
    if (field === "name") courses[idx].name = el.value.trim();
    if (field === "hours")
      courses[idx].hours = Math.max(1, parseInt(el.value || "1", 10));
    if (field === "enrollees")
      courses[idx].enrollees = Math.max(1, parseInt(el.value || "1", 10));
    assignCourseColors();
    saveData();
  }
});

document.addEventListener("click", (e) => {
  const el = e.target;
  if (el.id === "btnAddRoom") {
    rooms.push({ name: "", capacity: 1 });
    renderRoomsUI();
    saveData();
  }
  if (el.id === "btnAddCourse") {
    courses.push({ name: "", hours: 1, enrollees: 1 });
    renderCoursesUI();
    assignCourseColors();
    saveData();
  }
  if (el.dataset.action === "remove-room") {
    rooms.splice(Number(el.dataset.idx), 1);
    renderRoomsUI();
    saveData();
  }
  if (el.dataset.action === "remove-course") {
    courses.splice(Number(el.dataset.idx), 1);
    renderCoursesUI();
    assignCourseColors();
    saveData();
  }
  if (el.id === "btnLoadDefaults") {
    loadData(true);
    saveData();
  }
  if (el.id === "btnClearStorage") {
    clearStorage();
    loadData(false);
  }
  if (el.id === "generateBtn") {
    generateSchedule();
  }
  if (e.target.matches(".day-nav button[data-day-idx]")) {
    selectedDayIdx = Number(e.target.getAttribute("data-day-idx"));
    // Re-render schedule with the same data
    generateSchedule();
  }
});
//Colors / Legends
function assignCourseColors() {
  courseColorMap = {};
  courses.forEach((c, i) => {
    courseColorMap[c.name] = PALETTE[i % PALETTE.length];
  });
  renderLegend();
}
function renderLegend(page = 0) {
  const box = document.getElementById("legend");
  box.innerHTML = "";
  const pageSize = 20;
  const startIdx = page * pageSize;
  const endIdx = Math.min(courses.length, startIdx + pageSize);
  for (let idx = startIdx; idx < endIdx; idx++) {
    const c = courses[idx];
    const el = document.createElement("div");
    el.className = "legend-item";
    el.innerHTML = `
      <div class="legend-color" style="background:${
        courseColorMap[c.name] || "#ddd"
      }"></div>
      <span>${c.name} &nbsp;•&nbsp; ${c.enrollees} students</span>
    `;
    box.appendChild(el);
  }
  // Pagination for legend (max 3 page numbers)
  const totalPages = Math.ceil(courses.length / pageSize);
  if (totalPages > 1) {
    const nav = document.createElement("div");
    nav.className = "pagination";
    let start = Math.max(0, page - 1);
    let end = Math.min(totalPages - 1, page + 1);
    if (page === 0) end = Math.min(2, totalPages - 1);
    if (page === totalPages - 1) start = Math.max(0, totalPages - 3);
    for (let i = start; i <= end; i++) {
      const btn = document.createElement("button");
      btn.textContent = i + 1;
      btn.disabled = i === page;
      btn.addEventListener("click", () => renderLegend(i));
      nav.appendChild(btn);
    }
    box.appendChild(nav);
  }
}

//Greedy Scheduling Core
function generateEmptySchedule() {
  // schedule[room][day] = Array(HOURS_PER_DAY).fill(null)
  const schedule = {};
  rooms.forEach((r) => {
    schedule[r.name] = {};
    DAYS.forEach(
      (d) => (schedule[r.name][d] = Array(HOURS_PER_DAY).fill(null))
    );
  });
  return schedule;
}

function generateSchedule() {
  const alertsBox = document.getElementById("alerts");
  alertsBox.innerHTML = "";

  // Basic validation
  if (rooms.length === 0 || courses.length === 0) {
    alertsBox.innerHTML = `<div class="alert">Add at least one room and one course.</div>`;
    document.getElementById("scheduleOutput").innerHTML = "";
    return;
  }

  // Greedy order: larger classes first, then more hours
  const sortedCourses = [...courses].sort((a, b) => {
    if (b.enrollees !== a.enrollees) return b.enrollees - a.enrollees;
    return b.hours - a.hours;
  });

  const schedule = generateEmptySchedule();

  // For each course, choose the smallest fitting room, then place earliest blocks
  const unscheduled = [];

  for (const course of sortedCourses) {
    const fittingRooms = rooms
      .filter((r) => r.capacity >= course.enrollees)
      .sort((a, b) => a.capacity - b.capacity);

    if (fittingRooms.length === 0) {
      unscheduled.push(
        `${course.name}: needs ${course.enrollees} seats (no fitting room).`
      );
      continue;
    }

    let hoursLeft = course.hours;
    let scheduled = false;

    for (const roomObj of fittingRooms) {
      const chosenRoom = roomObj.name;
      let roomHoursLeft = hoursLeft;

      // Iterate days to enforce max 2h/day
      outer: while (roomHoursLeft > 0) {
        let placedSomething = false;

        for (const day of DAYS) {
          if (roomHoursLeft <= 0) break;

          // place a 2h block if possible, else 1h
          let attemptSizes = [Math.min(2, roomHoursLeft), 1].filter(
            (s) => s > 0
          );

          for (const blockSize of attemptSizes) {
            // find earliest consecutive free block in chosenRoom/day
            const row = schedule[chosenRoom][day];
            const limit = HOURS_PER_DAY - blockSize;
            let placedHere = false;

            for (let h = 0; h <= limit; h++) {
              let free = true;
              for (let k = 0; k < blockSize; k++) {
                if (row[h + k] !== null) {
                  free = false;
                  break;
                }
              }
              if (free) {
                for (let k = 0; k < blockSize; k++) {
                  row[h + k] = course.name;
                }
                roomHoursLeft -= blockSize;
                hoursLeft -= blockSize;
                placedHere = true;
                placedSomething = true;
                break;
              }
            }
            if (hoursLeft <= 0) break outer;
            if (placedHere) break; // move to next day for this course (max 2h/day)
          }
        }

        if (!placedSomething) {
          // Could not place any block for remaining hours in this room
          break;
        }
      }

      // If all hours scheduled, break out of rooms loop
      if (hoursLeft <= 0) {
        scheduled = true;
        break;
      }
      // Otherwise, try next best-fit room
    }

    if (hoursLeft > 0) {
      unscheduled.push(
        `${course.name}: ${hoursLeft}h not scheduled (no free slots left 9:00–18:00).`
      );
    }
  }

  // Render schedule + warnings
  renderSchedule(schedule);

  if (unscheduled.length) {
    const box = document.getElementById("alerts");
    box.innerHTML = `<div class="alert"><strong>Unscheduled:</strong><br>${unscheduled
      .map((x) => `• ${x}`)
      .join("<br>")}</div>`;
  }

  // Persist current data
  saveData();
}

//Rendering (table)

/* We render a row per hour. For each room we merge consecutive slots
   (rowspan) so multi-hour blocks appear as a single colored cell. */
function renderSchedule(schedule) {
  const roomsOrder = Object.keys(schedule);
  const day = DAYS[selectedDayIdx];

  // Navigation buttons
  let navHtml = `<div class="day-nav">`;
  DAYS.forEach((d, i) => {
    navHtml += `<button ${
      i === selectedDayIdx ? "disabled" : ""
    } data-day-idx="${i}">${d}</button>`;
  });
  navHtml += `</div>`;

  // Table header for selected day
  let html = navHtml + `<table><thead><tr><th>Room</th>`;
  for (let h = 0; h < HOURS_PER_DAY; h++) {
    html += `<th>${day} ${START_HOUR + h}:00</th>`;
  }
  html += `</tr></thead><tbody>`;

  // Each row is a room
  for (const room of roomsOrder) {
    html += `<tr><td class="room">${room}</td>`;
    for (let h = 0; h < HOURS_PER_DAY; h++) {
      const courseName = schedule[room][day][h];
      if (!courseName) {
        html += `<td></td>`;
        continue;
      }
      let span = 1;
      for (
        let nextH = h + 1;
        nextH < HOURS_PER_DAY && schedule[room][day][nextH] === courseName;
        nextH++
      ) {
        span++;
      }
      if (h === 0 || schedule[room][day][h - 1] !== courseName) {
        const color = courseColorMap[courseName] || "#ddd";
        const course = courses.find((c) => c.name === courseName);
        const enrollees = course ? course.enrollees : "?";
        const capacity =
          (rooms.find((r) => r.name === room) || {}).capacity ?? "?";
        const overcap =
          typeof enrollees === "number" &&
          typeof capacity === "number" &&
          enrollees > capacity;

        html += `
          <td class="slot ${
            overcap ? "overcap" : ""
          }" colspan="${span}" style="background:${color}">
            <div class="slot-content">
              ${courseName}<br>
              (${enrollees} / ${capacity})
            </div>
          </td>
        `;
      }
      h += span - 1;
    }
    html += `</tr>`;
  }

  html += `</tbody></table>`;
  document.getElementById("scheduleOutput").innerHTML = html;

  renderLegend();
}

// Startup
window.addEventListener("DOMContentLoaded", () => {
  // Prefill Department/Student ID from localStorage if you want later;
  // currently they're informational fields only.
});
