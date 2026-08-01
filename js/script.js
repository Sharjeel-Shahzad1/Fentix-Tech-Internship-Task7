document.addEventListener('DOMContentLoaded', () => {
  const studentForm = document.getElementById('studentForm');
  const studentIdField = document.getElementById('studentId');
  const fullNameField = document.getElementById('fullName');
  const emailField = document.getElementById('emailAddress');
  const phoneField = document.getElementById('phoneNumber');
  const courseField = document.getElementById('courseName');
  const searchField = document.getElementById('searchInput');
  const sortField = document.getElementById('sortSelect');
  const submitButton = document.getElementById('submitBtn');
  const resetButton = document.getElementById('resetBtn');
  const tableBody = document.getElementById('studentTableBody');
  const alertContainer = document.getElementById('alertContainer');
  const studentCount = document.getElementById('studentCount');
  const nameCounter = document.getElementById('nameCounter');

  const fields = {
    fullName: {
      input: fullNameField,
      error: document.getElementById('fullNameError')
    },
    emailAddress: {
      input: emailField,
      error: document.getElementById('emailError')
    },
    phoneNumber: {
      input: phoneField,
      error: document.getElementById('phoneError')
    },
    courseName: {
      input: courseField,
      error: document.getElementById('courseError')
    }
  };

  const storageKey = 'student-registration-records';
  let students = loadStudents();
  let currentEditId = null;

  initializePage();

  function initializePage() {
    renderTable();
    updateStudentCount();
    updateNameCounter();
    bindEvents();
  }

  function bindEvents() {
    studentForm.addEventListener('submit', handleFormSubmit);
    resetButton.addEventListener('click', handleFormReset);

    fullNameField.addEventListener('input', () => {
      restrictFullNameInput();
      validateFullName();
      updateNameCounter();
    });

    emailField.addEventListener('input', validateEmail);
    phoneField.addEventListener('input', () => {
      restrictPhoneInput();
      validatePhone();
    });
    courseField.addEventListener('change', validateCourse);

    searchField.addEventListener('input', renderTable);
    sortField.addEventListener('change', renderTable);
  }

  function handleFormSubmit(event) {
    event.preventDefault();

    const isNameValid = validateFullName();
    const isEmailValid = validateEmail();
    const isPhoneValid = validatePhone();
    const isCourseValid = validateCourse();

    if (!isNameValid || !isEmailValid || !isPhoneValid || !isCourseValid) {
      showAlert('Please correct the highlighted fields before submitting the form.', 'danger');
      return;
    }

    const studentData = {
      id: currentEditId || createUniqueId(),
      fullName: fullNameField.value.trim(),
      emailAddress: emailField.value.trim(),
      phoneNumber: phoneField.value.trim(),
      courseName: courseField.value
    };

    if (currentEditId) {
      students = students.map((student) => (student.id === currentEditId ? studentData : student));
      showAlert('Student information updated successfully.', 'success');
    } else {
      students.push(studentData);
      showAlert('Student registered successfully.', 'success');
    }

    saveStudents();
    renderTable();
    resetFormState();
    fullNameField.focus();
  }

  function handleFormReset() {
    clearFieldState();
    currentEditId = null;
    studentIdField.value = '';
    submitButton.textContent = 'Register Student';
    updateNameCounter();
  }

  function validateFullName() {
    const value = fullNameField.value.trim();
    const alphabetPattern = /^[A-Za-z]+(?:\s+[A-Za-z]+)*$/;

    if (value.length === 0) {
      return setFieldError(fields.fullName, 'Full Name is required.');
    }

    if (value.length < 3) {
      return setFieldError(fields.fullName, 'Full Name must be at least 3 characters long.');
    }

    if (!alphabetPattern.test(value)) {
      return setFieldError(fields.fullName, 'Full Name can contain only alphabets and spaces.');
    }

    return setFieldSuccess(fields.fullName);
  }

  function validateEmail() {
    const value = emailField.value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (value.length === 0) {
      return setFieldError(fields.emailAddress, 'Email Address is required.');
    }

    if (!emailPattern.test(value)) {
      return setFieldError(fields.emailAddress, 'Please enter a valid email address.');
    }

    return setFieldSuccess(fields.emailAddress);
  }

  function validatePhone() {
    const value = phoneField.value.trim();
    const phonePattern = /^03\d{9}$/;

    if (value.length === 0) {
      return setFieldError(fields.phoneNumber, 'Phone Number is required.');
    }

    if (!/^\d+$/.test(value)) {
      return setFieldError(fields.phoneNumber, 'Phone Number must contain only digits.');
    }

    if (value.length !== 11) {
      return setFieldError(fields.phoneNumber, 'Phone Number must be exactly 11 digits long.');
    }

    if (!phonePattern.test(value)) {
      return setFieldError(fields.phoneNumber, 'Phone Number must start with 03 for Pakistani mobile format.');
    }

    return setFieldSuccess(fields.phoneNumber);
  }

  function validateCourse() {
    if (!courseField.value) {
      return setFieldError(fields.courseName, 'Please select a course.');
    }

    return setFieldSuccess(fields.courseName);
  }

  function setFieldError(field, message) {
    field.input.classList.add('is-invalid');
    field.input.classList.remove('is-valid');
    field.error.textContent = message;
    return false;
  }

  function setFieldSuccess(field) {
    field.input.classList.remove('is-invalid');
    field.input.classList.add('is-valid');
    field.error.textContent = '';
    return true;
  }

  function clearFieldState() {
    studentForm.reset();

    Object.values(fields).forEach((field) => {
      field.input.classList.remove('is-invalid', 'is-valid');
      field.error.textContent = '';
    });

    searchField.value = searchField.value;
    courseField.value = '';
  }

  function resetFormState() {
    studentForm.reset();
    clearFieldState();
    currentEditId = null;
    studentIdField.value = '';
    submitButton.textContent = 'Register Student';
    updateNameCounter();
  }

  function renderTable() {
    const searchTerm = searchField.value.trim().toLowerCase();
    const sortValue = sortField.value;

    let filteredStudents = students.filter((student) => {
      const combinedText = `${student.fullName} ${student.emailAddress} ${student.courseName}`.toLowerCase();
      return combinedText.includes(searchTerm);
    });

    if (sortValue === 'asc') {
      filteredStudents.sort((firstStudent, secondStudent) => firstStudent.fullName.localeCompare(secondStudent.fullName));
    } else if (sortValue === 'desc') {
      filteredStudents.sort((firstStudent, secondStudent) => secondStudent.fullName.localeCompare(firstStudent.fullName));
    }

    if (filteredStudents.length === 0) {
      const emptyMessage = searchTerm
        ? 'No matching student records found.'
        : 'No Student Registered Yet.';

      tableBody.innerHTML = `
        <tr>
          <td colspan="6" class="text-center py-5 empty-state">${emptyMessage}</td>
        </tr>
      `;
      updateStudentCount();
      return;
    }

    tableBody.innerHTML = filteredStudents
      .map((student, index) => `
        <tr>
          <td>${index + 1}</td>
          <td>${escapeHtml(student.fullName)}</td>
          <td>${escapeHtml(student.emailAddress)}</td>
          <td>${escapeHtml(student.phoneNumber)}</td>
          <td>${escapeHtml(student.courseName)}</td>
          <td>
            <div class="d-flex flex-wrap gap-2">
              <button type="button" class="btn btn-sm btn-outline-primary action-btn" data-action="edit" data-id="${student.id}">Edit</button>
              <button type="button" class="btn btn-sm btn-outline-danger action-btn" data-action="delete" data-id="${student.id}">Delete</button>
            </div>
          </td>
        </tr>
      `)
      .join('');

    updateStudentCount();
  }

  tableBody.addEventListener('click', (event) => {
    const actionButton = event.target.closest('button[data-action]');

    if (!actionButton) {
      return;
    }

    const studentId = actionButton.dataset.id;
    const actionType = actionButton.dataset.action;

    if (actionType === 'edit') {
      loadStudentForEdit(studentId);
    }

    if (actionType === 'delete') {
      deleteStudent(studentId);
    }
  });

  function loadStudentForEdit(studentId) {
    const selectedStudent = students.find((student) => student.id === studentId);

    if (!selectedStudent) {
      showAlert('Student record could not be found.', 'danger');
      return;
    }

    currentEditId = selectedStudent.id;
    studentIdField.value = selectedStudent.id;
    fullNameField.value = selectedStudent.fullName;
    emailField.value = selectedStudent.emailAddress;
    phoneField.value = selectedStudent.phoneNumber;
    courseField.value = selectedStudent.courseName;
    submitButton.textContent = 'Update Student';

    validateFullName();
    validateEmail();
    validatePhone();
    validateCourse();
    updateNameCounter();

    fullNameField.focus();
    showAlert('Student record loaded. You can now update the details.', 'warning');
  }

  function deleteStudent(studentId) {
    const selectedStudent = students.find((student) => student.id === studentId);

    if (!selectedStudent) {
      showAlert('Student record could not be found.', 'danger');
      return;
    }

    const shouldDelete = window.confirm(`Are you sure you want to delete ${selectedStudent.fullName}?`);

    if (!shouldDelete) {
      return;
    }

    students = students.filter((student) => student.id !== studentId);
    saveStudents();
    renderTable();

    if (currentEditId === studentId) {
      resetFormState();
    }

    showAlert('Student record deleted successfully.', 'warning');
  }

  function saveStudents() {
    localStorage.setItem(storageKey, JSON.stringify(students));
  }

  function loadStudents() {
    const savedStudents = localStorage.getItem(storageKey);

    if (!savedStudents) {
      return [];
    }

    try {
      const parsedStudents = JSON.parse(savedStudents);
      return Array.isArray(parsedStudents) ? parsedStudents : [];
    } catch (error) {
      return [];
    }
  }

  function updateStudentCount() {
    studentCount.textContent = students.length.toString();
  }

  function updateNameCounter() {
    const currentLength = fullNameField.value.length;
    nameCounter.textContent = `${currentLength}/50`;
  }

  function restrictFullNameInput() {
    const cleanedValue = fullNameField.value.replace(/[^A-Za-z\s]/g, '').replace(/\s{2,}/g, ' ');
    if (fullNameField.value !== cleanedValue) {
      fullNameField.value = cleanedValue;
    }
  }

  function restrictPhoneInput() {
    const digitsOnly = phoneField.value.replace(/\D/g, '');
    if (phoneField.value !== digitsOnly) {
      phoneField.value = digitsOnly;
    }
  }

  function showAlert(message, type = 'success') {
    const alertId = `alert-${Date.now()}`;
    const alertMarkup = `
      <div id="${alertId}" class="alert alert-${type} alert-dismissible fade show fade-in" role="alert">
        ${escapeHtml(message)}
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
      </div>
    `;

    alertContainer.innerHTML = alertMarkup;

    window.setTimeout(() => {
      const activeAlert = document.getElementById(alertId);
      if (activeAlert) {
        const bootstrapAlert = bootstrap.Alert.getOrCreateInstance(activeAlert);
        bootstrapAlert.close();
      }
    }, 3000);
  }

  function createUniqueId() {
    return `student-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  function escapeHtml(value) {
    return value
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#039;');
  }
});
