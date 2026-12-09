// ==========================================
// ตั้งค่าการเชื่อมต่อ Supabase
// ==========================================
const SUPABASE_URL = "https://suxgqdroxuzorktustiw.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InN1eGdxZHJveHV6b3JrdHVzdGl3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY3MjI3OTIsImV4cCI6MjExMjI5ODc5Mn0.B96oAPGSAtxh2A86-tGkkb95KHf8wKcCOAPrPsLioao";
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const thaiMonths = [
    "มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน",
    "พฤษภาคม", "มิถุนายน", "กรกฎาคม", "สิงหาคม",
    "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"
];

const repeatLabels = {
    weekly: "ทุกสัปดาห์",
    monthly: "ทุกเดือน",
    yearly: "ทุกปี"
};

const categoryLabels = {
    general: "ทั่วไป",
    work: "งาน/เรียน",
    personal: "ส่วนตัว",
    finance: "การเงิน/บิล",
    health: "สุขภาพ"
};

// วันหยุดประจำทุกปี (MM-DD)
const fixedHolidays = {
    "01-01": "วันขึ้นปีใหม่",
    "04-06": "วันจักรี",
    "04-13": "วันสงกรานต์",
    "04-14": "วันสงกรานต์",
    "04-15": "วันสงกรานต์",
    "05-01": "วันแรงงานแห่งชาติ",
    "05-04": "วันฉัตรมงคล",
    "06-03": "วันเฉลิมฯ พระบรมราชินี",
    "07-28": "วันเฉลิมฯ ร.10",
    "08-12": "วันแม่แห่งชาติ",
    "10-13": "วันนวมินทรมหาราช",
    "10-23": "วันปิยมหาราช",
    "12-05": "วันพ่อแห่งชาติ / วันชาติ",
    "12-10": "วันรัฐธรรมนูญ",
    "12-31": "วันสิ้นปี"
};

// วันหยุดรายปี / วันพระใหญ่ / วันหยุดชดเชย (YYYY-MM-DD)
const yearlyHolidays = {
    "2026-01-02": "วันหยุดพิเศษ (ครม.)",
    "2026-03-03": "วันมาฆบูชา",
    "2026-05-13": "วันพืชมงคล",
    "2026-05-31": "วันวิสาขบูชา",
    "2026-06-01": "ชดเชยวันวิสาขบูชา",
    "2026-07-29": "วันอาสาฬหบูชา",
    "2026-07-30": "วันเข้าพรรษา",
    "2026-12-07": "ชดเชยวันพ่อแห่งชาติ",
    "2026-12-16": "วันหยุดพิเศษ (พระราชพิธีถวายพระเพลิงพระบรมศพฯ)",

    "2027-02-21": "วันมาฆบูชา",
    "2027-02-22": "ชดเชยวันมาฆบูชา",
    "2027-05-03": "ชดเชยวันแรงงาน",
    "2027-05-20": "วันวิสาขบูชา",
    "2027-07-18": "วันอาสาฬหบูชา",
    "2027-07-19": "วันเข้าพรรษา",
    "2027-07-20": "ชดเชยวันอาสาฬหบูชา",
    "2027-10-25": "ชดเชยวันปิยมหาราช",
    "2027-12-06": "ชดเชยวันพ่อแห่งชาติ"
};

const initialNow = new Date();
let currentMonth = initialNow.getMonth();
let currentYear = initialNow.getFullYear();
let selectedDateKey = formatDateKey(currentYear, currentMonth, initialNow.getDate());
let currentFilter = "all";
let currentCategoryFilter = "all";
let showingUpcoming = false;
let editingTask = null;
let tempEditSubtasks = [];
let draggedTaskInfo = null;
let notifiedKeys = new Set();

let currentUser = null;
let authMode = "login";
let realtimeChannel = null;
let allTasks = [];
let customHolidays = [];

// ตัวแปรป้องกัน ID ชน, AudioContext รั่ว และ Race Condition
let idSequence = 0;
let sharedAudioCtx = null;
const inFlightTaskIds = new Set();

const THEME_KEY = "win11_calendar_theme";

// Auth DOM Elements
const authScreenEl = document.getElementById("auth-screen");
const appWindowEl = document.getElementById("app-window");
const authSubtitleEl = document.getElementById("auth-subtitle");
const authFormEl = document.getElementById("auth-form");
const authEmailEl = document.getElementById("auth-email");
const authPasswordEl = document.getElementById("auth-password");
const authMessageEl = document.getElementById("auth-message");
const authSubmitBtn = document.getElementById("auth-submit-btn");
const userEmailBadgeEl = document.getElementById("user-email-badge");
const logoutBtn = document.getElementById("logout-btn");

// App DOM Elements
const syncStatusEl = document.getElementById("sync-status");
const syncNowBtn = document.getElementById("sync-now-btn");
const notifyBtn = document.getElementById("notify-btn");
const countdownListEl = document.getElementById("countdown-list");
const monthSelectEl = document.getElementById("month-select");
const yearSelectEl = document.getElementById("year-select");
const calendarBodyEl = document.getElementById("calendar-body");
const holidaySummaryEl = document.getElementById("holiday-summary");
const monthlySummaryEl = document.getElementById("monthly-summary");
const selectedDateTitleEl = document.getElementById("selected-date-title");
const taskFormEl = document.getElementById("task-form");
const taskInputEl = document.getElementById("task-input");
const taskCategoryEl = document.getElementById("task-category");
const taskTimeEl = document.getElementById("task-time");
const taskPriorityEl = document.getElementById("task-priority");
const taskRepeatEl = document.getElementById("task-repeat");
const filterCategoryEl = document.getElementById("filter-category");
const taskListEl = document.getElementById("task-list");
const liveClockEl = document.getElementById("live-clock");
const prevBtn = document.getElementById("prev-btn");
const nextBtn = document.getElementById("next-btn");
const todayBtn = document.getElementById("today-btn");
const clearDoneBtn = document.getElementById("clear-done-btn");
const searchInputEl = document.getElementById("search-input");
const toggleUpcomingBtn = document.getElementById("toggle-upcoming-btn");
const pendingTotalCountEl = document.getElementById("pending-total-count");
const globalResultsEl = document.getElementById("global-results");
const exportBtn = document.getElementById("export-btn");
const importBtn = document.getElementById("import-btn");
const importFileEl = document.getElementById("import-file");

// Edit Task Modal Elements
const editModalEl = document.getElementById("edit-modal");
const editFormEl = document.getElementById("edit-form");
const editTextEl = document.getElementById("edit-text");
const editCategoryEl = document.getElementById("edit-category");
const editDateEl = document.getElementById("edit-date");
const editTimeEl = document.getElementById("edit-time");
const editPriorityEl = document.getElementById("edit-priority");
const editRepeatEl = document.getElementById("edit-repeat");
const editNotesEl = document.getElementById("edit-notes");
const newSubtaskInputEl = document.getElementById("new-subtask-input");
const addSubtaskBtn = document.getElementById("add-subtask-btn");
const subtaskEditListEl = document.getElementById("subtask-edit-list");
const closeModalBtn = document.getElementById("close-modal-btn");
const cancelModalBtn = document.getElementById("cancel-modal-btn");

// Custom Holiday Modal Elements
const openHolidayModalBtn = document.getElementById("open-holiday-modal-btn");
const holidayModalEl = document.getElementById("holiday-modal");
const holidayFormEl = document.getElementById("holiday-form");
const holidayNameInputEl = document.getElementById("holiday-name-input");
const holidayDateInputEl = document.getElementById("holiday-date-input");
const holidayRepeatInputEl = document.getElementById("holiday-repeat-input");
const closeHolidayModalBtn = document.getElementById("close-holiday-modal-btn");
const cancelHolidayModalBtn = document.getElementById("cancel-holiday-modal-btn");

// สร้างเลข ID 15 หลักที่ไม่ชนกันและไม่เกิน Number.MAX_SAFE_INTEGER
function generateUniqueId() {
    idSequence = (idSequence + 1) % 100;
    return Date.now() * 100 + idSequence;
}

function setSyncStatus(state, text) {
    syncStatusEl.className = `sync-badge ${state}`;
    syncStatusEl.textContent = text;
}

// ==========================================
// Toast Notification สไตล์ Windows 11 (แทน alert)
// ==========================================
function showToast(message, type = "info") {
    let container = document.getElementById("win-toast-container");
    if (!container) {
        container = document.createElement("div");
        container.id = "win-toast-container";
        container.className = "win-toast-container";
        document.body.appendChild(container);
    }

    const toast = document.createElement("div");
    toast.className = `win-toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);

    setTimeout(() => {
        toast.classList.add("fade-out");
        toast.addEventListener("transitionend", () => toast.remove(), { once: true });
    }, 3200);
}

// ==========================================
// ระบบสมัครสมาชิก & เข้าสู่ระบบ (Supabase Auth)
// ==========================================
function showAuthMessage(text, isSuccess = false) {
    authMessageEl.textContent = text;
    authMessageEl.className = "auth-message" + (isSuccess ? " success" : "");
    authMessageEl.classList.remove("hidden");
}

function hideAuthMessage() {
    authMessageEl.classList.add("hidden");
}

document.querySelectorAll(".auth-tab").forEach(tab => {
    tab.addEventListener("click", () => {
        document.querySelectorAll(".auth-tab").forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
        authMode = tab.dataset.authMode;
        hideAuthMessage();

        if (authMode === "login") {
            authSubtitleEl.textContent = "เข้าสู่ระบบเพื่อซิงก์ข้อมูลส่วนตัวของคุณ";
            authSubmitBtn.textContent = "เข้าสู่ระบบ";
            authPasswordEl.setAttribute("autocomplete", "current-password");
        } else {
            authSubtitleEl.textContent = "สร้างบัญชีใหม่เพื่อแยกพื้นที่เก็บข้อมูลของคุณ";
            authSubmitBtn.textContent = "สมัครสมาชิก";
            authPasswordEl.setAttribute("autocomplete", "new-password");
        }
    });
});

authFormEl.addEventListener("submit", async (e) => {
    e.preventDefault();
    hideAuthMessage();

    const email = authEmailEl.value.trim();
    const password = authPasswordEl.value;
    if (!email || !password) return;

    authSubmitBtn.disabled = true;
    authSubmitBtn.textContent = authMode === "login" ? "กำลังเข้าสู่ระบบ..." : "กำลังสมัครสมาชิก...";

    if (authMode === "login") {
        const { error } = await supabaseClient.auth.signInWithPassword({ email, password });
        if (error) {
            showAuthMessage("อีเมลหรือรหัสผ่านไม่ถูกต้อง: " + error.message);
        }
    } else {
        const { data, error } = await supabaseClient.auth.signUp({ email, password });
        if (error) {
            showAuthMessage("สมัครสมาชิกไม่สำเร็จ: " + error.message);
        } else if (!data.session) {
            showAuthMessage("สมัครสมาชิกสำเร็จ! กรุณาเช็กอีเมลเพื่อยืนยันบัญชี หรือปิด Confirm email ใน Supabase", true);
        }
    }

    authSubmitBtn.disabled = false;
    authSubmitBtn.textContent = authMode === "login" ? "เข้าสู่ระบบ" : "สมัครสมาชิก";
});

logoutBtn.addEventListener("click", async () => {
    await supabaseClient.auth.signOut();
});

async function onUserSignedIn(user) {
    currentUser = user;
    userEmailBadgeEl.textContent = `👤 ${user.email}`;
    authScreenEl.classList.add("hidden");
    appWindowEl.classList.remove("hidden");

    allTasks = loadLocalCache();
    customHolidays = loadCustomHolidaysCache();
    updatePendingCounter();
    refreshAllViews();

    await fetchAllFromSupabase();
    setupRealtimeSync();
}

function onUserSignedOut() {
    currentUser = null;
    allTasks = [];
    customHolidays = [];
    inFlightTaskIds.clear();
    if (realtimeChannel) {
        supabaseClient.removeChannel(realtimeChannel);
        realtimeChannel = null;
    }
    appWindowEl.classList.add("hidden");
    authScreenEl.classList.remove("hidden");
    authPasswordEl.value = "";
    hideAuthMessage();
}

// ==========================================
// Local Cache แยกตามบัญชีผู้ใช้
// ==========================================
function getTasksCacheKey() {
    return currentUser ? `win11_tasks_${currentUser.id}` : "simple_calendar_tasks";
}

function getHolidaysCacheKey() {
    return currentUser ? `win11_holidays_${currentUser.id}` : "win11_custom_holidays";
}

function loadLocalCache() {
    try {
        const raw = localStorage.getItem(getTasksCacheKey());
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed.map(normalizeRow) : [];
    } catch {
        return [];
    }
}

function saveLocalCache() {
    try {
        localStorage.setItem(getTasksCacheKey(), JSON.stringify(allTasks));
        updatePendingCounter();
    } catch (e) {
        console.error("Local cache error:", e);
    }
}

function loadCustomHolidaysCache() {
    try {
        const raw = localStorage.getItem(getHolidaysCacheKey());
        return raw ? JSON.parse(raw) : [];
    } catch {
        return [];
    }
}

function saveCustomHolidaysCache() {
    try {
        localStorage.setItem(getHolidaysCacheKey(), JSON.stringify(customHolidays));
    } catch {}
}

function normalizeRow(row) {
    return {
        id: Number(row.id),
        user_id: row.user_id || (currentUser ? currentUser.id : null),
        date_key: row.date_key,
        text: row.text,
        category: row.category || "general",
        time: row.time || "",
        priority: row.priority || "normal",
        repeat: row.repeat || "none",
        notes: row.notes || "",
        subtasks: Array.isArray(row.subtasks) ? row.subtasks : [],
        done: Boolean(row.done),
        completed_dates: Array.isArray(row.completed_dates) ? row.completed_dates : []
    };
}

// ==========================================
// เช็กงาน & วันสำคัญในแต่ละวัน
// ==========================================
function isTaskDoneOnDate(task, dateKey) {
    if (!task.repeat || task.repeat === "none") return Boolean(task.done);
    return (task.completed_dates || []).includes(dateKey);
}

function doesTaskOccurOnDate(task, targetDateKey) {
    if (task.date_key === targetDateKey) return true;
    if (!task.repeat || task.repeat === "none") return false;
    if (targetDateKey < task.date_key) return false;

    const [sy, sm, sd] = task.date_key.split("-").map(Number);
    const [ty, tm, td] = targetDateKey.split("-").map(Number);

    if (task.repeat === "weekly") {
        return new Date(sy, sm - 1, sd).getDay() === new Date(ty, tm - 1, td).getDay();
    }
    if (task.repeat === "monthly") return sd === td;
    if (task.repeat === "yearly") return sm === tm && sd === td;
    return false;
}

function getTasksForDate(dateKey) {
    return allTasks
        .filter(t => doesTaskOccurOnDate(t, dateKey))
        .map(t => ({
            ...t,
            isDoneToday: isTaskDoneOnDate(t, dateKey)
        }));
}

function getCustomHolidaysForDate(year, month, date) {
    const mm = String(month + 1).padStart(2, "0");
    const dd = String(date).padStart(2, "0");
    const targetKey = `${year}-${mm}-${dd}`;
    const targetMD = `${mm}-${dd}`;

    return customHolidays.filter(h => {
        if (h.date_key === targetKey) return true;
        if (h.repeat_yearly && h.date_key.slice(5) === targetMD && targetKey >= h.date_key) return true;
        return false;
    });
}

// ==========================================
// Supabase Sync (ป้องกัน Race Condition)
// ==========================================
async function fetchAllFromSupabase() {
    if (!currentUser || !window.supabase) return;

    setSyncStatus("", "⏳ กำลังซิงก์...");
    const [tasksRes, holidaysRes] = await Promise.all([
        supabaseClient.from("calendar_tasks").select("*").order("id", { ascending: true }),
        supabaseClient.from("custom_holidays").select("*").order("id", { ascending: true })
    ]);

    if (tasksRes.error) {
        console.error("Supabase tasks error:", tasksRes.error);
        setSyncStatus("offline", `⚠️ ออฟไลน์ (${tasksRes.error.code || "Error"})`);
        syncStatusEl.title = tasksRes.error.message;
        return;
    }

    syncStatusEl.title = "เชื่อมต่อฐานข้อมูลส่วนตัวเรียบร้อย";

    // Merge ข้อมูลจาก Cloud โดยไม่ทับรายการที่ผู้ใช้กำลังแก้ไขค้างอยู่ (inFlightTaskIds)
    const serverTasks = tasksRes.data.map(normalizeRow);
    const mergedMap = new Map(serverTasks.map(t => [t.id, t]));

    allTasks.forEach(localTask => {
        if (inFlightTaskIds.has(localTask.id)) {
            mergedMap.set(localTask.id, localTask);
        }
    });

    allTasks = Array.from(mergedMap.values()).sort((a, b) => a.id - b.id);
    saveLocalCache();

    if (!holidaysRes.error && holidaysRes.data) {
        customHolidays = holidaysRes.data.map(h => ({
            id: Number(h.id),
            user_id: h.user_id,
            date_key: h.date_key,
            name: h.name,
            repeat_yearly: Boolean(h.repeat_yearly)
        }));
        saveCustomHolidaysCache();
    }

    refreshAllViews();
    setSyncStatus("online", "☁️ ซิงก์แล้ว");
}

function setupRealtimeSync() {
    if (!currentUser) return;
    if (realtimeChannel) supabaseClient.removeChannel(realtimeChannel);

    realtimeChannel = supabaseClient
        .channel(`user_calendar_${currentUser.id}`)
        .on(
            "postgres_changes",
            { event: "*", schema: "public", table: "calendar_tasks", filter: `user_id=eq.${currentUser.id}` },
            (payload) => {
                const recordId = Number(payload.new?.id || payload.old?.id);
                if (inFlightTaskIds.has(recordId)) return;

                if (payload.eventType === "INSERT") {
                    const incoming = normalizeRow(payload.new);
                    if (!allTasks.some(t => t.id === incoming.id)) allTasks.push(incoming);
                } else if (payload.eventType === "UPDATE") {
                    const updated = normalizeRow(payload.new);
                    const idx = allTasks.findIndex(t => t.id === updated.id);
                    if (idx !== -1) allTasks[idx] = updated;
                    else allTasks.push(updated);
                } else if (payload.eventType === "DELETE") {
                    allTasks = allTasks.filter(t => t.id !== recordId);
                }
                saveLocalCache();
                refreshAllViews();
            }
        )
        .on(
            "postgres_changes",
            { event: "*", schema: "public", table: "custom_holidays", filter: `user_id=eq.${currentUser.id}` },
            (payload) => {
                if (payload.eventType === "INSERT") {
                    const h = payload.new;
                    if (!customHolidays.some(item => item.id === Number(h.id))) {
                        customHolidays.push({ id: Number(h.id), user_id: h.user_id, date_key: h.date_key, name: h.name, repeat_yearly: Boolean(h.repeat_yearly) });
                    }
                } else if (payload.eventType === "DELETE") {
                    customHolidays = customHolidays.filter(item => item.id !== Number(payload.old.id));
                }
                saveCustomHolidaysCache();
                refreshAllViews();
            }
        )
        .subscribe();
}

syncNowBtn.addEventListener("click", fetchAllFromSupabase);

// อัปเดตเต็มรูปแบบ (ใช้เมื่อเปลี่ยนวัน ย้ายวัน เพิ่ม/ลบงาน หรือซิงก์ข้อมูล)
function refreshAllViews() {
    renderCountdownWidget();
    renderCalendar(currentMonth, currentYear);
    renderTaskPanel();
    refreshGlobalView();
}

// อัปเดตเฉพาะส่วนที่จำเป็น (ใช้ตอนติ๊กถูกหน้างาน/รายการย่อย เพื่อไม่ให้วาดปฏิทินใหม่ทั้งเดือน)
function refreshAfterTaskToggle(dateKey) {
    renderTaskPanel();
    updateDayCellMeta(dateKey);
    renderMonthlySummary(currentMonth, currentYear);
    renderCountdownWidget();
    refreshGlobalView();
}

// ==========================================
// วิดเจ็ตนับถอยหลังวันสำคัญ (รองรับงานทำซ้ำด้วย)
// ==========================================
function renderCountdownWidget() {
    countdownListEl.innerHTML = "";
    const now = new Date();
    const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const upcomingEvents = [];

    for (let offset = 0; offset <= 45; offset++) {
        const dt = new Date(todayMidnight);
        dt.setDate(dt.getDate() + offset);
        const y = dt.getFullYear();
        const m = dt.getMonth();
        const d = dt.getDate();
        const dateKey = formatDateKey(y, m, d);

        const official = getOfficialHolidayName(y, m, d);
        if (official) upcomingEvents.push({ diffDays: offset, title: `🗓️ ${official}`, dateKey });

        const customs = getCustomHolidaysForDate(y, m, d);
        customs.forEach(c => upcomingEvents.push({ diffDays: offset, title: `🎉 ${c.name}`, dateKey }));

        // รวมงานสำคัญ/ด่วน ทั้งแบบปกติและแบบทำซ้ำที่ยังไม่เสร็จในวันนั้น
        allTasks.forEach(t => {
            if ((t.priority === "urgent" || t.priority === "important") && doesTaskOccurOnDate(t, dateKey)) {
                if (!isTaskDoneOnDate(t, dateKey)) {
                    upcomingEvents.push({
                        diffDays: offset,
                        title: `${t.priority === "urgent" ? "🔥" : "⭐"} ${t.text}`,
                        dateKey
                    });
                }
            }
        });
    }

    upcomingEvents.sort((a, b) => a.diffDays - b.diffDays);
    const topEvents = upcomingEvents.slice(0, 6);

    if (topEvents.length === 0) {
        const empty = document.createElement("span");
        empty.style.fontSize = "12px";
        empty.style.color = "var(--win-text-secondary)";
        empty.textContent = "ไม่มีวันหยุดหรือนัดหมายเร่งด่วนในช่วง 45 วันข้างหน้า";
        countdownListEl.appendChild(empty);
        return;
    }

    topEvents.forEach(ev => {
        const chip = document.createElement("div");
        chip.className = "countdown-chip";

        const badge = document.createElement("span");
        badge.className = "countdown-days" + (ev.diffDays === 0 ? " today" : "");
        badge.textContent = ev.diffDays === 0 ? "วันนี้!" : `อีก ${ev.diffDays} วัน`;

        const label = document.createElement("span");
        label.textContent = ev.title;

        chip.appendChild(badge);
        chip.appendChild(label);
        chip.addEventListener("click", () => jumpToDate(ev.dateKey));
        countdownListEl.appendChild(chip);
    });
}

// ==========================================
// Smart Quick-Add & Notification (ใช้ sharedAudioCtx)
// ==========================================
function parseQuickAddInput(rawText) {
    let text = rawText.trim();
    let extractedTime = "";
    let extractedPriority = "";

    const timeRegex = /(?:^|\s)([01]?\d|2[0-3])[:.]([0-5]\d)(?=\s|$)/;
    const timeMatch = text.match(timeRegex);
    if (timeMatch) {
        extractedTime = `${timeMatch[1].padStart(2, "0")}:${timeMatch[2]}`;
        text = text.replace(timeMatch[0], " ").trim();
    }

    if (/(?:^|\s)!!(?:\s|$)/.test(text) || text.endsWith("!!")) {
        extractedPriority = "urgent";
        text = text.replace(/!!/g, "").trim();
    } else if (/(?:^|\s)!(?:\s|$)/.test(text) || text.endsWith("!")) {
        extractedPriority = "important";
        text = text.replace(/!(?=\s|$)/g, "").trim();
    }

    return { text: text || rawText.trim(), extractedTime, extractedPriority };
}

function updateNotifyButtonUI() {
    if (!("Notification" in window)) {
        notifyBtn.style.display = "none";
        return;
    }
    notifyBtn.textContent = Notification.permission === "granted" ? "🔔" : "🔕";
    notifyBtn.title = Notification.permission === "granted"
        ? "เปิดการแจ้งเตือนเวลานัดอยู่"
        : "คลิกเพื่อเปิดการแจ้งเตือนเมื่อถึงเวลานัด";
}

notifyBtn.addEventListener("click", async () => {
    if (!("Notification" in window)) return;
    if (Notification.permission === "granted") {
        showToast("ระบบแจ้งเตือนเปิดใช้งานอยู่แล้ว เมื่อถึงเวลานัดจะแจ้งเตือนอัตโนมัติ", "info");
        return;
    }
    const perm = await Notification.requestPermission();
    updateNotifyButtonUI();
    if (perm === "granted") {
        new Notification("เปิดการแจ้งเตือนแล้ว", { body: "ระบบจะแจ้งเตือนคุณเมื่อถึงเวลานัดหมายในปฏิทิน" });
    }
});

function playNotificationBeep() {
    try {
        if (!sharedAudioCtx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return;
            sharedAudioCtx = new AudioCtx();
        }
        if (sharedAudioCtx.state === "suspended") {
            sharedAudioCtx.resume();
        }
        const osc = sharedAudioCtx.createOscillator();
        const gain = sharedAudioCtx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(880, sharedAudioCtx.currentTime);
        gain.gain.setValueAtTime(0.08, sharedAudioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, sharedAudioCtx.currentTime + 0.4);
        osc.connect(gain);
        gain.connect(sharedAudioCtx.destination);
        osc.start();
        osc.stop(sharedAudioCtx.currentTime + 0.4);
    } catch {}
}

function checkDueTasksForNotification() {
    if (!currentUser || !("Notification" in window) || Notification.permission !== "granted") return;

    const now = new Date();
    const todayKey = formatDateKey(now.getFullYear(), now.getMonth(), now.getDate());
    const currentTimeStr = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

    getTasksForDate(todayKey).forEach(task => {
        if (!task.isDoneToday && task.time === currentTimeStr) {
            const key = `${todayKey}_${task.id}_${currentTimeStr}`;
            if (!notifiedKeys.has(key)) {
                notifiedKeys.add(key);
                playNotificationBeep();
                new Notification(`⏰ ถึงเวลานัด: ${task.time} น.`, { body: task.text });
            }
        }
    });
}

// ==========================================
// ธีม, ตัวเลือกเดือน/ปี, นาฬิกา
// ==========================================
const authThemeSelectEl = document.getElementById("auth-theme-select");
const themeSelectEl = document.getElementById("theme-select");
const VALID_THEMES = ["light", "dark", "pastel", "matcha", "ocean", "sunset", "mocha", "cyberpunk"];

function applyTheme(themeName) {
    const selected = VALID_THEMES.includes(themeName) ? themeName : "light";
    document.body.dataset.theme = selected;
    if (themeSelectEl) themeSelectEl.value = selected;
    if (authThemeSelectEl) authThemeSelectEl.value = selected;
}

applyTheme(localStorage.getItem(THEME_KEY) || "light");

function handleThemeChange(event) {
    const newTheme = event.target.value;
    applyTheme(newTheme);
    localStorage.setItem(THEME_KEY, newTheme);
}

themeSelectEl.addEventListener("change", handleThemeChange);
authThemeSelectEl.addEventListener("change", handleThemeChange);

function initSelectors() {
    thaiMonths.forEach((m, idx) => {
        const opt = document.createElement("option");
        opt.value = idx;
        opt.textContent = m;
        monthSelectEl.appendChild(opt);
    });

    const baseYear = new Date().getFullYear();
    for (let y = baseYear - 5; y <= baseYear + 10; y++) {
        const opt = document.createElement("option");
        opt.value = y;
        opt.textContent = `พ.ศ. ${y + 543}`;
        yearSelectEl.appendChild(opt);
    }

    monthSelectEl.addEventListener("change", () => {
        currentMonth = Number(monthSelectEl.value);
        renderCalendar(currentMonth, currentYear);
    });

    yearSelectEl.addEventListener("change", () => {
        currentYear = Number(yearSelectEl.value);
        renderCalendar(currentMonth, currentYear);
    });
}

function updateClockAndChecks() {
    const now = new Date();
    const timeStr = now.toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    liveClockEl.textContent = `${now.getDate()} ${thaiMonths[now.getMonth()]} ${now.getFullYear() + 543} • ${timeStr} น.`;
    checkDueTasksForNotification();
}

updateClockAndChecks();
setInterval(updateClockAndChecks, 1000);

document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
        updateClockAndChecks();
    }
});

function formatDateKey(year, month, date) {
    return `${year}-${String(month + 1).padStart(2, "0")}-${String(date).padStart(2, "0")}`;
}

function getTodayKey() {
    const now = new Date();
    return formatDateKey(now.getFullYear(), now.getMonth(), now.getDate());
}

function formatThaiDateFromKey(dateKey) {
    const [y, m, d] = dateKey.split("-").map(Number);
    return `${d} ${thaiMonths[m - 1]} ${y + 543}`;
}

function getOfficialHolidayName(year, month, date) {
    const mm = String(month + 1).padStart(2, "0");
    const dd = String(date).padStart(2, "0");
    const fixedKey = `${mm}-${dd}`;
    const yearlyKey = `${year}-${mm}-${dd}`;

    const holidays = [];
    if (fixedHolidays[fixedKey]) holidays.push(fixedHolidays[fixedKey]);
    if (yearlyHolidays[yearlyKey]) holidays.push(yearlyHolidays[yearlyKey]);
    return holidays.length > 0 ? holidays.join(" / ") : null;
}

// ==========================================
// เรนเดอร์ปฏิทิน + อัปเดตจุดสีเฉพาะช่องวันที่
// ==========================================
function buildDayCellMetaElement(dayTasks) {
    if (dayTasks.length === 0) return null;

    const bottomMeta = document.createElement("div");
    bottomMeta.className = "cell-bottom-meta";

    const dotsWrap = document.createElement("div");
    dotsWrap.className = "category-dots";
    const uniqueCats = [...new Set(dayTasks.map(t => t.category || "general"))];
    uniqueCats.forEach(cat => {
        const dot = document.createElement("span");
        dot.className = `dot cat-${cat}`;
        dot.title = categoryLabels[cat] || cat;
        dotsWrap.appendChild(dot);
    });
    bottomMeta.appendChild(dotsWrap);

    const pendingCount = dayTasks.filter(t => !t.isDoneToday).length;
    const badge = document.createElement("div");
    badge.className = "task-badge" + (pendingCount === 0 ? " all-done" : "");
    badge.textContent = pendingCount > 0
        ? `${pendingCount}/${dayTasks.length} งาน`
        : `✓ ครบ ${dayTasks.length}`;
    bottomMeta.appendChild(badge);

    return bottomMeta;
}

// อัปเดตตัวเลขงาน/จุดสีเฉพาะช่องวันที่ที่ระบุ โดยไม่ต้องวาดปฏิทินใหม่ทั้งหมด
function updateDayCellMeta(dateKey) {
    const cell = calendarBodyEl.querySelector(`.day-cell[data-date-key="${dateKey}"]`);
    if (!cell) return;

    const oldMeta = cell.querySelector(".cell-bottom-meta");
    if (oldMeta) oldMeta.remove();

    const dayTasks = getTasksForDate(dateKey);
    const newMeta = buildDayCellMetaElement(dayTasks);
    if (newMeta) cell.appendChild(newMeta);
}

function renderMonthlySummary(month, year) {
    if (!monthlySummaryEl) return;

    const daysInMonth = new Date(year, month + 1, 0).getDate();
    let totalTasks = 0;
    let doneTasks = 0;

    for (let day = 1; day <= daysInMonth; day++) {
        const dateKey = formatDateKey(year, month, day);
        const dayTasks = getTasksForDate(dateKey);
        totalTasks += dayTasks.length;
        doneTasks += dayTasks.filter(t => t.isDoneToday).length;
    }

    const pendingTasks = totalTasks - doneTasks;
    monthlySummaryEl.innerHTML = `
        <span>งานทั้งหมด <strong>${totalTasks}</strong></span>
        <span class="summary-sep">•</span>
        <span class="summary-done">เสร็จแล้ว <strong>${doneTasks}</strong></span>
        <span class="summary-sep">•</span>
        <span class="summary-pending">ค้างทำ <strong>${pendingTasks}</strong></span>
    `;
}

function renderCalendar(month, year) {
    monthSelectEl.value = month;
    yearSelectEl.value = year;

    calendarBodyEl.innerHTML = "";
    const monthHolidays = [];
    const todayKey = getTodayKey();

    const firstDayOfMonth = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    for (let i = 0; i < firstDayOfMonth; i++) {
        const emptyCell = document.createElement("div");
        emptyCell.className = "day-cell empty";
        calendarBodyEl.appendChild(emptyCell);
    }

    for (let day = 1; day <= daysInMonth; day++) {
        const dateKey = formatDateKey(year, month, day);
        const dayOfWeek = new Date(year, month, day).getDay();
        const isToday = (dateKey === todayKey);
        const isSelected = (dateKey === selectedDateKey);
        const officialHoliday = getOfficialHolidayName(year, month, day);
        const personalHolidays = getCustomHolidaysForDate(year, month, day);
        const dayTasks = getTasksForDate(dateKey);

        const cell = document.createElement("div");
        cell.className = "day-cell";
        cell.dataset.dateKey = dateKey;
        if (dayOfWeek === 0) cell.classList.add("sunday");
        if (officialHoliday) cell.classList.add("holiday");
        if (personalHolidays.length > 0) cell.classList.add("personal-holiday");
        if (isToday) cell.classList.add("today");
        if (isSelected) cell.classList.add("selected");

        const numEl = document.createElement("div");
        numEl.className = "day-number";
        numEl.textContent = day;
        cell.appendChild(numEl);

        if (officialHoliday) {
            const tag = document.createElement("div");
            tag.className = "holiday-tag";
            tag.textContent = officialHoliday;
            tag.title = officialHoliday;
            cell.appendChild(tag);
            monthHolidays.push({ day, name: officialHoliday, isPersonal: false });
        }

        personalHolidays.forEach(ph => {
            const tag = document.createElement("div");
            tag.className = "holiday-tag personal";
            tag.textContent = `🎉 ${ph.name}`;
            tag.title = ph.name;
            cell.appendChild(tag);
            monthHolidays.push({ day, name: ph.name, isPersonal: true, id: ph.id });
        });

        const bottomMeta = buildDayCellMetaElement(dayTasks);
        if (bottomMeta) cell.appendChild(bottomMeta);

        cell.addEventListener("click", () => {
            if (selectedDateKey === dateKey) return;
            const prevSelected = calendarBodyEl.querySelector(".day-cell.selected");
            if (prevSelected) prevSelected.classList.remove("selected");
            cell.classList.add("selected");
            selectedDateKey = dateKey;
            renderTaskPanel();
        });

        cell.addEventListener("dragover", (e) => {
            e.preventDefault();
            cell.classList.add("drag-over");
        });

        cell.addEventListener("dragleave", () => cell.classList.remove("drag-over"));

        cell.addEventListener("drop", async (e) => {
            e.preventDefault();
            cell.classList.remove("drag-over");
            if (!draggedTaskInfo) return;
            await moveTaskToDate(draggedTaskInfo.taskId, dateKey);
            draggedTaskInfo = null;
        });

        calendarBodyEl.appendChild(cell);
    }

    renderHolidaySummary(monthHolidays, month);
    renderMonthlySummary(month, year);
}

async function moveTaskToDate(taskId, targetDateKey) {
    const task = allTasks.find(t => t.id === taskId);
    if (!task || task.date_key === targetDateKey) return;

    const prevDateKey = task.date_key;
    const prevSelectedKey = selectedDateKey;
    const prevYear = currentYear;
    const prevMonth = currentMonth;

    task.date_key = targetDateKey;
    selectedDateKey = targetDateKey;
    const [y, m] = targetDateKey.split("-").map(Number);
    currentYear = y;
    currentMonth = m - 1;

    saveLocalCache();
    refreshAllViews();

    inFlightTaskIds.add(task.id);
    setSyncStatus("", "⏳ กำลังย้ายวัน...");
    const { error } = await supabaseClient
        .from("calendar_tasks")
        .update({ date_key: targetDateKey })
        .eq("id", task.id);
    inFlightTaskIds.delete(task.id);

    if (error) {
        // Rollback หากบันทึกไม่สำเร็จ
        task.date_key = prevDateKey;
        selectedDateKey = prevSelectedKey;
        currentYear = prevYear;
        currentMonth = prevMonth;
        saveLocalCache();
        refreshAllViews();
        setSyncStatus("offline", "⚠️ ย้ายวันล้มเหลว");
        showToast("ย้ายวันไม่สำเร็จ กรุณาตรวจสอบการเชื่อมต่ออินเทอร์เน็ต", "error");
    } else {
        setSyncStatus("online", "☁️ ซิงก์แล้ว");
    }
}

// ==========================================
// เรนเดอร์รายการงานประจำวัน + Subtasks + Notes
// ==========================================
function sortTasks(tasks) {
    const prioWeight = { urgent: 3, important: 2, normal: 1 };
    return [...tasks].sort((a, b) => {
        if (a.isDoneToday !== b.isDoneToday) return a.isDoneToday ? 1 : -1;
        if (a.time && b.time && a.time !== b.time) return a.time.localeCompare(b.time);
        if (a.time && !b.time) return -1;
        if (!a.time && b.time) return 1;
        return (prioWeight[b.priority || "normal"] - prioWeight[a.priority || "normal"]);
    });
}

function renderTaskPanel() {
    const prevScrollTop = taskListEl.scrollTop;
    selectedDateTitleEl.textContent = `✓ สิ่งที่ต้องทำ • ${formatThaiDateFromKey(selectedDateKey)}`;
    taskListEl.innerHTML = "";

    const rawTasks = getTasksForDate(selectedDateKey);
    const sortedTasks = sortTasks(rawTasks);
    const filteredTasks = sortedTasks.filter(t => {
        if (currentFilter === "pending" && t.isDoneToday) return false;
        if (currentFilter === "done" && !t.isDoneToday) return false;
        if (currentCategoryFilter !== "all" && (t.category || "general") !== currentCategoryFilter) return false;
        return true;
    });

    if (filteredTasks.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-state";
        empty.textContent = rawTasks.length === 0
            ? "ไม่มีรายการในวันนี้ พิมพ์ด้านบนเพื่อเพิ่มบันทึกใหม่"
            : "ไม่มีรายการที่ตรงกับตัวกรองในวันนี้";
        taskListEl.appendChild(empty);
        return;
    }

    filteredTasks.forEach(task => {
        const prio = task.priority || "normal";
        const cat = task.category || "general";
        const li = document.createElement("li");
        li.className = `task-item cat-${cat}`;
        li.draggable = true;

        li.addEventListener("dragstart", () => {
            draggedTaskInfo = { taskId: task.id };
            li.classList.add("dragging");
        });
        li.addEventListener("dragend", () => li.classList.remove("dragging"));

        const mainRow = document.createElement("div");
        mainRow.className = "task-main-row";

        const left = document.createElement("div");
        left.className = "task-left";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "task-checkbox";
        checkbox.checked = task.isDoneToday;

        checkbox.addEventListener("change", async () => {
            const masterTask = allTasks.find(t => t.id === task.id);
            if (!masterTask) return;

            const prevDone = masterTask.done;
            const prevCompletedDates = [...(masterTask.completed_dates || [])];
            const targetDate = selectedDateKey;
            const isChecked = checkbox.checked;
            let updatePayload = {};

            if (!masterTask.repeat || masterTask.repeat === "none") {
                masterTask.done = isChecked;
                updatePayload = { done: isChecked };
            } else {
                const set = new Set(masterTask.completed_dates || []);
                if (isChecked) set.add(targetDate);
                else set.delete(targetDate);
                masterTask.completed_dates = Array.from(set);
                updatePayload = { completed_dates: masterTask.completed_dates };
            }

            saveLocalCache();
            refreshAfterTaskToggle(targetDate);

            inFlightTaskIds.add(masterTask.id);
            setSyncStatus("", "⏳ กำลังบันทึก...");
            const { error } = await supabaseClient
                .from("calendar_tasks")
                .update(updatePayload)
                .eq("id", masterTask.id);
            inFlightTaskIds.delete(masterTask.id);

            if (error) {
                // Rollback สถานะติ๊กถูก
                masterTask.done = prevDone;
                masterTask.completed_dates = prevCompletedDates;
                saveLocalCache();
                refreshAfterTaskToggle(targetDate);
                setSyncStatus("offline", "⚠️ บันทึกล้มเหลว");
                showToast("บันทึกสถานะงานไม่สำเร็จ กรุณาลองใหม่", "error");
            } else {
                setSyncStatus("online", "☁️ ซิงก์แล้ว");
            }
        });

        const contentWrap = document.createElement("div");
        contentWrap.className = "task-content-wrap";

        const span = document.createElement("span");
        span.className = "task-text" + (task.isDoneToday ? " done" : "");
        span.textContent = task.text;
        contentWrap.appendChild(span);

        if (task.notes && task.notes.trim() !== "") {
            const notesDiv = document.createElement("div");
            notesDiv.className = "task-notes-preview";
            notesDiv.textContent = task.notes;
            contentWrap.appendChild(notesDiv);
        }

        const meta = document.createElement("div");
        meta.className = "task-meta-badges";

        if (cat !== "general") {
            const catPill = document.createElement("span");
            catPill.className = "cat-pill";
            catPill.textContent = categoryLabels[cat] || cat;
            meta.appendChild(catPill);
        }
        if (task.time) {
            const timeBadge = document.createElement("span");
            timeBadge.textContent = `⏰ ${task.time} น.`;
            meta.appendChild(timeBadge);
        }
        if (prio === "important" || prio === "urgent") {
            const prioBadge = document.createElement("span");
            prioBadge.className = `prio-pill prio-${prio}`;
            prioBadge.textContent = prio === "urgent" ? "ด่วนมาก" : "สำคัญ";
            meta.appendChild(prioBadge);
        }
        if (task.repeat && task.repeat !== "none") {
            const repBadge = document.createElement("span");
            repBadge.className = "repeat-pill";
            repBadge.textContent = `🔁 ${repeatLabels[task.repeat] || task.repeat}`;
            meta.appendChild(repBadge);
        }
        if (task.subtasks && task.subtasks.length > 0) {
            const doneSub = task.subtasks.filter(s => s.done).length;
            const subBadge = document.createElement("span");
            subBadge.textContent = `☑️ ${doneSub}/${task.subtasks.length}`;
            meta.appendChild(subBadge);
        }

        if (meta.children.length > 0) contentWrap.appendChild(meta);

        left.appendChild(checkbox);
        left.appendChild(contentWrap);

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const editBtn = document.createElement("button");
        editBtn.type = "button";
        editBtn.className = "btn-action";
        editBtn.textContent = "✏️";
        editBtn.title = "แก้ไข / เพิ่มโน้ตและรายการย่อย";
        editBtn.addEventListener("click", () => openEditModal(task.id));

        const deleteBtn = document.createElement("button");
        deleteBtn.type = "button";
        deleteBtn.className = "btn-action delete";
        deleteBtn.textContent = "ลบ";
        deleteBtn.title = "ลบรายการนี้";
        deleteBtn.addEventListener("click", async () => {
            const backupTasks = [...allTasks];
            allTasks = allTasks.filter(t => t.id !== task.id);
            saveLocalCache();
            refreshAllViews();

            inFlightTaskIds.add(task.id);
            setSyncStatus("", "⏳ กำลังลบ...");
            const { error } = await supabaseClient
                .from("calendar_tasks")
                .delete()
                .eq("id", task.id);
            inFlightTaskIds.delete(task.id);

            if (error) {
                allTasks = backupTasks;
                saveLocalCache();
                refreshAllViews();
                setSyncStatus("offline", "⚠️ ลบล้มเหลว");
                showToast("ลบรายการไม่สำเร็จ กรุณาลองใหม่", "error");
            } else {
                setSyncStatus("online", "☁️ ซิงก์แล้ว");
            }
        });

        actions.appendChild(editBtn);
        actions.appendChild(deleteBtn);

        mainRow.appendChild(left);
        mainRow.appendChild(actions);
        li.appendChild(mainRow);

        if (task.subtasks && task.subtasks.length > 0) {
            const subBox = document.createElement("div");
            subBox.className = "task-subtasks-box";

            task.subtasks.forEach((sub, subIdx) => {
                const subLabel = document.createElement("label");
                subLabel.className = "subtask-inline-item";

                const subCheck = document.createElement("input");
                subCheck.type = "checkbox";
                subCheck.checked = Boolean(sub.done);
                subCheck.addEventListener("change", async () => {
                    const masterTask = allTasks.find(t => t.id === task.id);
                    if (!masterTask) return;

                    const prevSubDone = masterTask.subtasks[subIdx].done;
                    masterTask.subtasks[subIdx].done = subCheck.checked;
                    saveLocalCache();
                    renderTaskPanel();

                    inFlightTaskIds.add(masterTask.id);
                    setSyncStatus("", "⏳ กำลังบันทึก...");
                    const { error } = await supabaseClient
                        .from("calendar_tasks")
                        .update({ subtasks: masterTask.subtasks })
                        .eq("id", masterTask.id);
                    inFlightTaskIds.delete(masterTask.id);

                    if (error) {
                        masterTask.subtasks[subIdx].done = prevSubDone;
                        saveLocalCache();
                        renderTaskPanel();
                        setSyncStatus("offline", "⚠️ บันทึกล้มเหลว");
                        showToast("บันทึกรายการย่อยไม่สำเร็จ", "error");
                    } else {
                        setSyncStatus("online", "☁️ ซิงก์แล้ว");
                    }
                });

                const subText = document.createElement("span");
                subText.className = sub.done ? "done" : "";
                subText.textContent = sub.text;

                subLabel.appendChild(subCheck);
                subLabel.appendChild(subText);
                subBox.appendChild(subLabel);
            });

            li.appendChild(subBox);
        }

        taskListEl.appendChild(li);
    });

    // คืนตำแหน่ง Scroll เดิมไม่ให้เด้งกลับด้านบน
    taskListEl.scrollTop = prevScrollTop;
}

// ==========================================
// Modal แก้ไขงาน + Notes + Subtasks
// ==========================================
function renderModalSubtasks() {
    subtaskEditListEl.innerHTML = "";
    tempEditSubtasks.forEach((sub, idx) => {
        const li = document.createElement("li");
        li.className = "subtask-edit-item";

        const label = document.createElement("label");
        const chk = document.createElement("input");
        chk.type = "checkbox";
        chk.checked = Boolean(sub.done);
        chk.addEventListener("change", () => {
            tempEditSubtasks[idx].done = chk.checked;
            renderModalSubtasks();
        });

        const span = document.createElement("span");
        span.className = sub.done ? "done" : "";
        span.textContent = sub.text;

        label.appendChild(chk);
        label.appendChild(span);

        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "btn-action delete";
        delBtn.textContent = "✕";
        delBtn.addEventListener("click", () => {
            tempEditSubtasks.splice(idx, 1);
            renderModalSubtasks();
        });

        li.appendChild(label);
        li.appendChild(delBtn);
        subtaskEditListEl.appendChild(li);
    });
}

function handleAddSubtaskInModal() {
    const val = newSubtaskInputEl.value.trim();
    if (!val) return;
    tempEditSubtasks.push({ id: generateUniqueId(), text: val, done: false });
    newSubtaskInputEl.value = "";
    renderModalSubtasks();
    newSubtaskInputEl.focus();
}

addSubtaskBtn.addEventListener("click", handleAddSubtaskInModal);
newSubtaskInputEl.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        e.preventDefault();
        handleAddSubtaskInModal();
    }
});

function openEditModal(taskId) {
    const masterTask = allTasks.find(t => t.id === taskId);
    if (!masterTask) return;

    editingTask = masterTask;
    editTextEl.value = masterTask.text;
    editCategoryEl.value = masterTask.category || "general";
    editDateEl.value = masterTask.date_key;
    editTimeEl.value = masterTask.time || "";
    editPriorityEl.value = masterTask.priority || "normal";
    editRepeatEl.value = masterTask.repeat || "none";
    editNotesEl.value = masterTask.notes || "";
    tempEditSubtasks = JSON.parse(JSON.stringify(masterTask.subtasks || []));

    renderModalSubtasks();
    editModalEl.classList.remove("hidden");
    editTextEl.focus();
}

function closeEditModal() {
    editingTask = null;
    editModalEl.classList.add("hidden");
}

closeModalBtn.addEventListener("click", closeEditModal);
cancelModalBtn.addEventListener("click", closeEditModal);
editModalEl.addEventListener("click", (e) => {
    if (e.target === editModalEl) closeEditModal();
});

editFormEl.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!editingTask) return;

    const updatedFields = {
        text: editTextEl.value.trim(),
        category: editCategoryEl.value || "general",
        date_key: editDateEl.value,
        time: editTimeEl.value || "",
        priority: editPriorityEl.value || "normal",
        repeat: editRepeatEl.value || "none",
        notes: editNotesEl.value.trim(),
        subtasks: tempEditSubtasks
    };

    if (!updatedFields.text || !updatedFields.date_key) return;

    const targetTask = editingTask;
    const prevSnapshot = JSON.parse(JSON.stringify(targetTask));
    const targetId = targetTask.id;

    Object.assign(targetTask, updatedFields);

    selectedDateKey = updatedFields.date_key;
    const [y, m] = selectedDateKey.split("-").map(Number);
    currentYear = y;
    currentMonth = m - 1;

    closeEditModal();
    saveLocalCache();
    refreshAllViews();

    inFlightTaskIds.add(targetId);
    setSyncStatus("", "⏳ กำลังบันทึก...");
    const { error } = await supabaseClient
        .from("calendar_tasks")
        .update(updatedFields)
        .eq("id", targetId);
    inFlightTaskIds.delete(targetId);

    if (error) {
        Object.assign(targetTask, prevSnapshot);
        saveLocalCache();
        refreshAllViews();
        setSyncStatus("offline", "⚠️ บันทึกล้มเหลว");
        showToast("บันทึกการแก้ไขไม่สำเร็จ กรุณาลองใหม่", "error");
    } else {
        setSyncStatus("online", "☁️ ซิงก์แล้ว");
    }
});

// ==========================================
// Modal เพิ่มวันสำคัญส่วนตัว (Custom Holidays)
// ==========================================
openHolidayModalBtn.addEventListener("click", () => {
    holidayNameInputEl.value = "";
    holidayDateInputEl.value = selectedDateKey;
    holidayRepeatInputEl.checked = true;
    holidayModalEl.classList.remove("hidden");
    holidayNameInputEl.focus();
});

function closeHolidayModal() {
    holidayModalEl.classList.add("hidden");
}

closeHolidayModalBtn.addEventListener("click", closeHolidayModal);
cancelHolidayModalBtn.addEventListener("click", closeHolidayModal);
holidayModalEl.addEventListener("click", (e) => {
    if (e.target === holidayModalEl) closeHolidayModal();
});

holidayFormEl.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!currentUser) return;

    const name = holidayNameInputEl.value.trim();
    const dateKey = holidayDateInputEl.value;
    if (!name || !dateKey) return;

    const newHoliday = {
        id: generateUniqueId(),
        user_id: currentUser.id,
        date_key: dateKey,
        name: name,
        repeat_yearly: holidayRepeatInputEl.checked
    };

    customHolidays.push(newHoliday);
    saveCustomHolidaysCache();
    closeHolidayModal();
    jumpToDate(dateKey);
    renderCountdownWidget();

    setSyncStatus("", "⏳ กำลังบันทึก...");
    const { error } = await supabaseClient
        .from("custom_holidays")
        .insert([newHoliday]);

    if (error) {
        customHolidays = customHolidays.filter(h => h.id !== newHoliday.id);
        saveCustomHolidaysCache();
        refreshAllViews();
        setSyncStatus("offline", "⚠️ บันทึกล้มเหลว");
        showToast("บันทึกวันสำคัญไม่สำเร็จ กรุณาลองใหม่", "error");
    } else {
        setSyncStatus("online", "☁️ ซิงก์แล้ว");
    }
});

// ==========================================
// เพิ่มงานใหม่ & ล้างที่เสร็จแล้ว & ตัวกรอง
// ==========================================
taskFormEl.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!currentUser) return;

    const rawText = taskInputEl.value.trim();
    if (!rawText) return;

    const { text, extractedTime, extractedPriority } = parseQuickAddInput(rawText);

    const newTask = {
        id: generateUniqueId(),
        user_id: currentUser.id,
        date_key: selectedDateKey,
        text: text,
        category: taskCategoryEl.value || "general",
        time: taskTimeEl.value || extractedTime || "",
        priority: extractedPriority || taskPriorityEl.value || "normal",
        repeat: taskRepeatEl.value || "none",
        notes: "",
        subtasks: [],
        done: false,
        completed_dates: []
    };

    allTasks.push(newTask);
    saveLocalCache();

    taskInputEl.value = "";
    taskTimeEl.value = "";
    taskPriorityEl.value = "normal";
    taskRepeatEl.value = "none";
    refreshAllViews();

    inFlightTaskIds.add(newTask.id);
    setSyncStatus("", "⏳ กำลังบันทึก...");
    const { error } = await supabaseClient
        .from("calendar_tasks")
        .insert([newTask]);
    inFlightTaskIds.delete(newTask.id);

    if (error) {
        allTasks = allTasks.filter(t => t.id !== newTask.id);
        saveLocalCache();
        refreshAllViews();
        setSyncStatus("offline", "⚠️ บันทึกล้มเหลว");
        showToast("เพิ่มรายการไม่สำเร็จ กรุณาลองใหม่", "error");
    } else {
        setSyncStatus("online", "☁️ ซิงก์แล้ว");
    }
});

clearDoneBtn.addEventListener("click", async () => {
    const targetDate = selectedDateKey;
    const backupTasks = JSON.parse(JSON.stringify(allTasks));

    // 1. งานปกติที่เสร็จแล้วในวันนี้ (ลบออก)
    const doneNonRepeatIds = allTasks
        .filter(t => t.date_key === targetDate && (!t.repeat || t.repeat === "none") && t.done)
        .map(t => t.id);

    // 2. งานทำซ้ำที่ติ๊กเสร็จในวันนี้ (ล้างสถานะเสร็จของวันนี้)
    const doneRepeatTasks = allTasks.filter(
        t => t.repeat && t.repeat !== "none" && doesTaskOccurOnDate(t, targetDate) && isTaskDoneOnDate(t, targetDate)
    );

    if (doneNonRepeatIds.length === 0 && doneRepeatTasks.length === 0) return;

    allTasks = allTasks.filter(t => !doneNonRepeatIds.includes(t.id));
    doneRepeatTasks.forEach(t => {
        t.completed_dates = (t.completed_dates || []).filter(d => d !== targetDate);
    });

    saveLocalCache();
    refreshAllViews();

    setSyncStatus("", "⏳ กำลังล้างรายการ...");
    const requests = [];

    if (doneNonRepeatIds.length > 0) {
        requests.push(
            supabaseClient.from("calendar_tasks").delete().in("id", doneNonRepeatIds)
        );
    }
    doneRepeatTasks.forEach(t => {
        requests.push(
            supabaseClient.from("calendar_tasks").update({ completed_dates: t.completed_dates }).eq("id", t.id)
        );
    });

    const results = await Promise.all(requests);
    const hasError = results.some(r => r.error);

    if (hasError) {
        allTasks = backupTasks;
        saveLocalCache();
        refreshAllViews();
        setSyncStatus("offline", "⚠️ ล้างรายการล้มเหลว");
        showToast("ล้างรายการที่เสร็จแล้วไม่สำเร็จ", "error");
    } else {
        setSyncStatus("online", "☁️ ซิงก์แล้ว");
    }
});

document.querySelectorAll(".filter-chip").forEach(btn => {
    btn.addEventListener("click", () => {
        document.querySelectorAll(".filter-chip").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        currentFilter = btn.dataset.filter;
        renderTaskPanel();
    });
});

filterCategoryEl.addEventListener("change", () => {
    currentCategoryFilter = filterCategoryEl.value;
    renderTaskPanel();
});

// ==========================================
// ค้นหาข้ามวัน + งานค้าง + Overdue
// ==========================================
function updatePendingCounter() {
    const todayKey = getTodayKey();
    const total = allTasks.filter(t => {
        const checkKey = (t.repeat && t.repeat !== "none" && t.date_key < todayKey) ? todayKey : t.date_key;
        return !isTaskDoneOnDate(t, checkKey);
    }).length;
    pendingTotalCountEl.textContent = total;
}

function jumpToDate(dateKey) {
    const [y, m] = dateKey.split("-").map(Number);
    currentYear = y;
    currentMonth = m - 1;
    selectedDateKey = dateKey;
    renderCalendar(currentMonth, currentYear);
    renderTaskPanel();
}

function renderGlobalList(items, emptyMessage) {
    globalResultsEl.innerHTML = "";
    globalResultsEl.classList.remove("hidden");

    if (items.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-state";
        empty.textContent = emptyMessage;
        globalResultsEl.appendChild(empty);
        return;
    }

    const todayKey = getTodayKey();

    items.forEach(task => {
        const isRecurring = task.repeat && task.repeat !== "none";
        const effectiveDateKey = isRecurring && task.date_key < todayKey ? todayKey : task.date_key;
        const isDone = isTaskDoneOnDate(task, effectiveDateKey);
        const isOverdue = !isDone && !isRecurring && task.date_key < todayKey;

        const div = document.createElement("div");
        div.className = "global-result-item" + (isOverdue ? " overdue" : "");

        const textSpan = document.createElement("span");
        textSpan.textContent = (isDone ? "✓ " : "• ") + task.text;
        if (isDone) textSpan.style.textDecoration = "line-through";

        const rightBox = document.createElement("div");
        rightBox.className = "global-result-right";

        if (isOverdue) {
            const overdueTag = document.createElement("span");
            overdueTag.className = "overdue-badge";
            overdueTag.textContent = "เลยกำหนด";
            rightBox.appendChild(overdueTag);

            const moveBtn = document.createElement("button");
            moveBtn.type = "button";
            moveBtn.className = "btn-move-today";
            moveBtn.textContent = "เลื่อนมาวันนี้";
            moveBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                moveTaskToDate(task.id, todayKey);
            });
            rightBox.appendChild(moveBtn);
        }

        const dateSpan = document.createElement("span");
        dateSpan.className = "global-result-date";
        dateSpan.textContent = isRecurring
            ? `🔁 ${repeatLabels[task.repeat]}`
            : formatThaiDateFromKey(task.date_key);
        rightBox.appendChild(dateSpan);

        div.appendChild(textSpan);
        div.appendChild(rightBox);
        div.addEventListener("click", () => jumpToDate(effectiveDateKey));
        globalResultsEl.appendChild(div);
    });
}

function refreshGlobalView() {
    const query = searchInputEl.value.trim().toLowerCase();
    const sorted = [...allTasks].sort((a, b) => a.date_key.localeCompare(b.date_key));
    const todayKey = getTodayKey();

    if (query) {
        showingUpcoming = false;
        const matches = sorted.filter(t =>
            t.text.toLowerCase().includes(query) ||
            (t.notes && t.notes.toLowerCase().includes(query))
        );
        renderGlobalList(matches, `ไม่พบงานที่ตรงกับ "${searchInputEl.value}"`);
    } else if (showingUpcoming) {
        const pendingItems = sorted.filter(t => {
            const checkKey = (t.repeat && t.repeat !== "none" && t.date_key < todayKey) ? todayKey : t.date_key;
            return !isTaskDoneOnDate(t, checkKey);
        });
        renderGlobalList(pendingItems, "ยอดเยี่ยม! ไม่มีงานค้างในระบบ");
    } else {
        globalResultsEl.classList.add("hidden");
    }
}

searchInputEl.addEventListener("input", refreshGlobalView);

toggleUpcomingBtn.addEventListener("click", () => {
    searchInputEl.value = "";
    showingUpcoming = !showingUpcoming;
    refreshGlobalView();
});

// ==========================================
// Export / Import JSON (ซิงก์ให้ตรงกับฐานข้อมูล 100%)
// ==========================================
exportBtn.addEventListener("click", () => {
    const backupPayload = {
        tasks: allTasks,
        custom_holidays: customHolidays
    };
    const blob = new Blob([JSON.stringify(backupPayload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `calendar-backup-${selectedDateKey}.json`;
    a.click();
    URL.revokeObjectURL(url);
});

importBtn.addEventListener("click", () => importFileEl.click());

importFileEl.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file || !currentUser) return;
    const reader = new FileReader();
    reader.onload = async () => {
        try {
            const parsed = JSON.parse(reader.result);
            let importedTasks = [];
            let importedHolidays = [];

            if (Array.isArray(parsed)) {
                importedTasks = parsed.map(t => normalizeRow({ ...t, user_id: currentUser.id }));
            } else if (parsed && Array.isArray(parsed.tasks)) {
                importedTasks = parsed.tasks.map(t => normalizeRow({ ...t, user_id: currentUser.id }));
                importedHolidays = Array.isArray(parsed.custom_holidays)
                    ? parsed.custom_holidays.map(h => ({ ...h, id: Number(h.id), user_id: currentUser.id }))
                    : [];
            } else {
                throw new Error("Invalid format");
            }

            const prevTasks = [...allTasks];
            const prevHolidays = [...customHolidays];

            setSyncStatus("", "⏳ กำลังนำเข้าข้อมูล...");

            // หา ID เก่าที่ไม่มีในไฟล์ที่ Import เพื่อลบออกจาก Supabase
            const importedTaskIds = new Set(importedTasks.map(t => t.id));
            const obsoleteTaskIds = prevTasks.filter(t => !importedTaskIds.has(t.id)).map(t => t.id);

            const importedHolidayIds = new Set(importedHolidays.map(h => h.id));
            const obsoleteHolidayIds = prevHolidays.filter(h => !importedHolidayIds.has(h.id)).map(h => h.id);

            if (obsoleteTaskIds.length > 0) {
                const { error } = await supabaseClient.from("calendar_tasks").delete().in("id", obsoleteTaskIds);
                if (error) throw error;
            }
            if (importedTasks.length > 0) {
                const { error } = await supabaseClient.from("calendar_tasks").upsert(importedTasks);
                if (error) throw error;
            }

            if (obsoleteHolidayIds.length > 0) {
                const { error } = await supabaseClient.from("custom_holidays").delete().in("id", obsoleteHolidayIds);
                if (error) throw error;
            }
            if (importedHolidays.length > 0) {
                const { error } = await supabaseClient.from("custom_holidays").upsert(importedHolidays);
                if (error) throw error;
            }

            allTasks = importedTasks;
            customHolidays = importedHolidays;
            saveLocalCache();
            saveCustomHolidaysCache();
            refreshAllViews();

            setSyncStatus("online", "☁️ นำเข้าและซิงก์แล้ว");
            showToast("นำเข้าข้อมูลและซิงก์ลงบัญชีเรียบร้อยแล้ว", "success");
        } catch {
            setSyncStatus("offline", "⚠️ นำเข้าล้มเหลว");
            showToast("ไฟล์ไม่ถูกต้อง หรือเกิดข้อผิดพลาดในการเชื่อมต่อฐานข้อมูล", "error");
        }
        importFileEl.value = "";
    };
    reader.readAsText(file);
});

// ==========================================
// รายการวันหยุดและวันสำคัญประจำเดือน
// ==========================================
function renderHolidaySummary(monthHolidays, month) {
    holidaySummaryEl.innerHTML = "";
    if (monthHolidays.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-state";
        empty.textContent = "ไม่มีวันหยุดหรือวันสำคัญในเดือนนี้";
        holidaySummaryEl.appendChild(empty);
        return;
    }

    monthHolidays.sort((a, b) => a.day - b.day);

    const ul = document.createElement("ul");
    ul.className = "holiday-list";
    monthHolidays.forEach(item => {
        const li = document.createElement("li");
        if (item.isPersonal) li.className = "personal-item";

        const left = document.createElement("div");
        left.className = "holiday-item-left";

        const dateSpan = document.createElement("span");
        dateSpan.className = "holiday-date-label";
        dateSpan.textContent = `${item.day} ${thaiMonths[month]}`;

        const nameSpan = document.createElement("span");
        nameSpan.textContent = item.isPersonal ? `🎉 ${item.name}` : item.name;

        left.appendChild(dateSpan);
        left.appendChild(nameSpan);
        li.appendChild(left);

        if (item.isPersonal && item.id) {
            const delBtn = document.createElement("button");
            delBtn.type = "button";
            delBtn.className = "btn-action delete";
            delBtn.textContent = "ลบ";
            delBtn.title = "ลบวันสำคัญส่วนตัวนี้";
            delBtn.addEventListener("click", async () => {
                const backupHolidays = [...customHolidays];
                customHolidays = customHolidays.filter(h => h.id !== item.id);
                saveCustomHolidaysCache();
                refreshAllViews();

                setSyncStatus("", "⏳ กำลังลบ...");
                const { error } = await supabaseClient
                    .from("custom_holidays")
                    .delete()
                    .eq("id", item.id);

                if (error) {
                    customHolidays = backupHolidays;
                    saveCustomHolidaysCache();
                    refreshAllViews();
                    setSyncStatus("offline", "⚠️ ลบล้มเหลว");
                    showToast("ลบวันสำคัญไม่สำเร็จ กรุณาลองใหม่", "error");
                } else {
                    setSyncStatus("online", "☁️ ซิงก์แล้ว");
                }
            });
            li.appendChild(delBtn);
        }

        ul.appendChild(li);
    });
    holidaySummaryEl.appendChild(ul);
}

prevBtn.addEventListener("click", () => {
    currentMonth--;
    if (currentMonth < 0) {
        currentMonth = 11;
        currentYear--;
    }
    renderCalendar(currentMonth, currentYear);
});

nextBtn.addEventListener("click", () => {
    currentMonth++;
    if (currentMonth > 11) {
        currentMonth = 0;
        currentYear++;
    }
    renderCalendar(currentMonth, currentYear);
});

todayBtn.addEventListener("click", () => {
    const now = new Date();
    currentMonth = now.getMonth();
    currentYear = now.getFullYear();
    selectedDateKey = formatDateKey(currentYear, currentMonth, now.getDate());
    renderCalendar(currentMonth, currentYear);
    renderTaskPanel();
});

document.addEventListener("keydown", (e) => {
    if (!currentUser) return;
    if (e.key === "Escape") {
        if (!editModalEl.classList.contains("hidden")) closeEditModal();
        if (!holidayModalEl.classList.contains("hidden")) closeHolidayModal();
        return;
    }
    if (["INPUT", "SELECT", "TEXTAREA"].includes(document.activeElement.tagName)) return;
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        const [y, m, d] = selectedDateKey.split("-").map(Number);
        const dt = new Date(y, m - 1, d + (e.key === "ArrowRight" ? 1 : -1));
        jumpToDate(formatDateKey(dt.getFullYear(), dt.getMonth(), dt.getDate()));
    }
});

// ==========================================
// เริ่มต้นทำงาน & ตรวจสอบสถานะการล็อกอิน
// ==========================================
initSelectors();
updateNotifyButtonUI();

supabaseClient.auth.onAuthStateChange((_event, session) => {
    if (session && session.user) {
        if (!currentUser || currentUser.id !== session.user.id) {
            onUserSignedIn(session.user);
        }
    } else {
        onUserSignedOut();
    }
});