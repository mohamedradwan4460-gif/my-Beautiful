// قائمة حفظ بيانات الطلاب
const studentsList = [];

// كلاس الطالب مع حماية الدرجات ونسبة الحضور باستخدام Private Fields
class Student {
  #grade1;
  #grade2;
  #grade3;
  #attendance;

  constructor(name, grade1, grade2, grade3, attendance) {
    if (typeof name !== "string" || name.trim() === "") {
      throw new Error("من فضلك اكتب اسم الطالب.");
    }

    this.name = name.trim();
    this.grade1 = grade1;
    this.grade2 = grade2;
    this.grade3 = grade3;
    this.attendance = attendance;
  }

  validateValue(value, label) {
    if (value === "" || value === null || value === undefined) {
      throw new Error(`حقل ${label} مطلوب ولا يمكن تركه فارغًا.`);
    }

    const numberValue = Number(value);
    if (!Number.isFinite(numberValue) || numberValue < 0 || numberValue > 100) {
      throw new Error(`قيمة ${label} يجب أن تكون رقمًا من 0 إلى 100.`);
    }
    return numberValue;
  }

  set grade1(value) {
    this.#grade1 = this.validateValue(value, "المادة الأولى");
  }
  get grade1() { return this.#grade1; }

  set grade2(value) {
    this.#grade2 = this.validateValue(value, "المادة الثانية");
  }
  get grade2() { return this.#grade2; }

  set grade3(value) {
    this.#grade3 = this.validateValue(value, "المادة الثالثة");
  }
  get grade3() { return this.#grade3; }

  set attendance(value) {
    this.#attendance = this.validateValue(value, "نسبة الحضور");
  }
  get attendance() { return this.#attendance; }

  get average() {
    return (this.#grade1 + this.#grade2 + this.#grade3) / 3;
  }
}

// الإمساك بعناصر الصفحة باستخدام getElementById
const studentForm = document.getElementById("studentForm");
const studentNameInput = document.getElementById("studentName");
const grade1Input = document.getElementById("grade1");
const grade2Input = document.getElementById("grade2");
const grade3Input = document.getElementById("grade3");
const attendanceInput = document.getElementById("attendance");
const errorBox = document.getElementById("errorBox");
const studentsListBox = document.getElementById("studentsList");
const studentCount = document.getElementById("studentCount");
const reportBox = document.getElementById("reportBox");
const mercyBtn = document.getElementById("mercyBtn");

function showError(message) {
  errorBox.textContent = message;
  errorBox.classList.remove("d-none");
}

function clearError() {
  errorBox.textContent = "";
  errorBox.classList.add("d-none");
}

function renderStudents() {
  studentsListBox.innerHTML = "";

  if (studentsList.length === 0) {
    studentsListBox.innerHTML = '<p class="text-secondary mb-0">لم تتم إضافة أي طالب حتى الآن.</p>';
  } else {
    studentsList.forEach((student, index) => {
      const card = document.createElement("div");
      card.className = "col-md-6";
      const details = document.createElement("div");
      details.className = "student-card";

      const title = document.createElement("h3");
      title.textContent = `${index + 1}. ${student.name}`;

      const grades = document.createElement("p");
      grades.textContent = `الدرجات: ${student.grade1} - ${student.grade2} - ${student.grade3}`;

      const attendance = document.createElement("p");
      attendance.textContent = `الحضور: ${student.attendance}%`;

      const average = document.createElement("p");
      average.textContent = `المتوسط: ${student.average.toFixed(2)}%`;

      details.append(title, grades, attendance, average);
      card.appendChild(details);
      studentsListBox.appendChild(card);
    });
  }

  studentCount.textContent = `${studentsList.length} طالب`;
}

// إضافة طالب مع اصطياد الأخطاء وعرضها على الشاشة
studentForm.addEventListener("submit", (event) => {
  event.preventDefault();
  clearError();

  try {
    const newStudent = new Student(
      studentNameInput.value,
      grade1Input.value,
      grade2Input.value,
      grade3Input.value,
      attendanceInput.value
    );

    studentsList.push(newStudent);
    renderStudents();
    studentForm.reset();
    reportBox.innerHTML = '<p class="text-secondary mb-0">تم تحديث قائمة الطلاب. اضغط على «تفعيل لجنة الرأفة» لإنشاء التقرير.</p>';
  } catch (error) {
    showError(error.message);
  }
});

// لجنة الرأفة باستخدام Filter و Map و Reduce
mercyBtn.addEventListener("click", () => {
  clearError();

  const strugglingStudents = studentsList.filter((student) => {
    return student.average >= 40 && student.average <= 49;
  });

  if (strugglingStudents.length === 0) {
    reportBox.innerHTML = `
      <div class="alert alert-info mb-0">
        لا يوجد طلاب متوسط درجاتهم بين 40 و49، لذلك لا توجد حالات تحتاج إلى لجنة الرأفة.
        <br>عدد الطلاب المتعثرين: <strong>0</strong>
      </div>`;
    return;
  }

  const studentsAfterMercy = strugglingStudents.map((student) => ({
    name: student.name,
    oldAverage: student.average,
    newAverage: student.average + 5
  }));

  const totalNewAverages = studentsAfterMercy.reduce((total, student) => {
    return total + student.newAverage;
  }, 0);

  const generalAverage = totalNewAverages / studentsAfterMercy.length;

  const namesHTML = studentsAfterMercy.map((student) => `
    <div class="report-name">
      <strong>${escapeHTML(student.name)}</strong>
      <span class="text-secondary"> — قبل الرأفة: ${student.oldAverage.toFixed(2)}%،
      بعد الرأفة: ${student.newAverage.toFixed(2)}%</span>
    </div>
  `).join("");

  reportBox.innerHTML = `
    <div class="report-summary mb-3">
      <div>عدد الطلاب المتعثرين: <strong>${studentsAfterMercy.length}</strong></div>
      <div class="mt-2">المتوسط العام بعد الرأفة: <strong>${generalAverage.toFixed(2)}%</strong></div>
    </div>
    <h3 class="h6 fw-bold">أسماء الطلاب ونتائجهم</h3>
    ${namesHTML}
  `;
});

// حماية أسماء الطلاب عند عرضها داخل HTML
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}
