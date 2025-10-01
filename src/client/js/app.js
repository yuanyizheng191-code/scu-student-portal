// Student Information System Main Logic
class StudentPortal {
    constructor() {
        this.init();
    }

    init() {
        this.bindEvents();
        this.loadAllStudents();
    }

    bindEvents() {
        // Search button click event
        document.getElementById('searchBtn').addEventListener('click', () => {
            this.handleSearch();
        });

        // Search input enter key event
        document.getElementById('searchInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.handleSearch();
            }
        });

        // Back button event
        document.getElementById('backBtn').addEventListener('click', () => {
            this.showSearchResults();
        });

        // Real-time search (optional)
        document.getElementById('searchInput').addEventListener('input', (e) => {
            // You can add real-time search functionality here
            // this.handleRealTimeSearch(e.target.value);
        });
    }

    async handleSearch() {
        const searchTerm = document.getElementById('searchInput').value.trim();
        
        if (!searchTerm) {
            this.showMessage('Please enter student ID or name to search', 'error');
            return;
        }

        try {
            this.showLoading('resultsContainer', 'Searching...');
            
            const response = await fetch(`/api/students/search?q=${encodeURIComponent(searchTerm)}`);
            const result = await response.json();

            if (result.success) {
                this.displaySearchResults(result.data, result.searchTerm);
            } else {
                this.showMessage(result.message, 'error');
            }
        } catch (error) {
            console.error('Search error:', error);
            this.showMessage('Search failed, please check your network connection', 'error');
        }
    }

    displaySearchResults(students, searchTerm) {
        const container = document.getElementById('resultsContainer');
        const countElement = document.getElementById('resultsCount');
        
        if (students.length === 0) {
            container.innerHTML = `
                <div class="message info">
                    No student information related to "${searchTerm}" found
                </div>
            `;
        } else {
            container.innerHTML = students.map(student => this.createStudentCard(student)).join('');
            
            // Add click event
            container.querySelectorAll('.student-card').forEach(card => {
                card.addEventListener('click', () => {
                    this.showStudentDetail(card.dataset.studentId);
                });
            });
        }
        
        countElement.textContent = students.length;
        this.showElement('resultsSection');
    }

    createStudentCard(student) {
        return `
            <div class="student-card" data-student-id="${student.id}">
                <div class="student-basic">
                    <div>
                        <div class="student-id">${student.id}</div>
                        <div class="student-name">${student.name}</div>
                        <div class="student-english-name">${student.englishName}</div>
                    </div>
                </div>
                <div class="student-info">
                    <div class="info-item">
                        <span class="info-label">Faculty</span>
                        <span class="info-value">${student.faculty}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">Major</span>
                        <span class="info-value">${student.major}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">Enrollment Year</span>
                        <span class="info-value">${student.enrollmentYear}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">Status</span>
                        <span class="info-value">${student.status}</span>
                    </div>
                </div>
            </div>
        `;
    }

    async showStudentDetail(studentId) {
        try {
            this.showLoading('detailContainer', 'Loading student information...');
            
            const [studentResponse, coursesResponse] = await Promise.all([
                fetch(`/api/student/${studentId}`),
                fetch(`/api/courses/${studentId}`)
            ]);

            const studentResult = await studentResponse.json();
            const coursesResult = await coursesResponse.json();

            if (studentResult.success) {
                this.displayStudentDetail(studentResult.data, coursesResult.data);
                this.showElement('detailSection');
                this.hideElement('resultsSection');
            } else {
                this.showMessage('Failed to load student information', 'error');
            }
        } catch (error) {
            console.error('Detail loading error:', error);
            this.showMessage('Loading failed, please check your network connection', 'error');
        }
    }

    displayStudentDetail(student, courses) {
        const container = document.getElementById('detailContainer');
        
        container.innerHTML = `
            <div class="detail-grid">
                <div class="detail-item">
                    <div class="detail-label">Student ID</div>
                    <div class="detail-value">${student.id}</div>
                </div>
                <div class="detail-item">
                    <div class="detail-label">Name</div>
                    <div class="detail-value">${student.name} (${student.englishName})</div>
                </div>
                <div class="detail-item">
                    <div class="detail-label">Email</div>
                    <div class="detail-value">${student.email}</div>
                </div>
                <div class="detail-item">
                    <div class="detail-label">Phone</div>
                    <div class="detail-value">${student.phone}</div>
                </div>
                <div class="detail-item">
                    <div class="detail-label">Faculty</div>
                    <div class="detail-value">${student.faculty}</div>
                </div>
                <div class="detail-item">
                    <div class="detail-label">Major</div>
                    <div class="detail-value">${student.major}</div>
                </div>
                <div class="detail-item">
                    <div class="detail-label">Enrollment Year</div>
                    <div class="detail-value">${student.enrollmentYear}</div>
                </div>
                <div class="detail-item">
                    <div class="detail-label">Status</div>
                    <div class="detail-value">${student.status}</div>
                </div>
            </div>
            
            <div class="courses-section">
                <h4>Course Information (${courses.length} courses)</h4>
                ${this.createCoursesTable(courses)}
            </div>
        `;
    }

    createCoursesTable(courses) {
        if (courses.length === 0) {
            return '<div class="message info">No course information available</div>';
        }

        return `
            <table class="courses-table">
                <thead>
                    <tr>
                        <th>Course Code</th>
                        <th>Course Name</th>
                        <th>Credits</th>
                        <th>Semester</th>
                        <th>Instructor</th>
                        <th>Grade</th>
                    </tr>
                </thead>
                <tbody>
                    ${courses.map(course => `
                        <tr>
                            <td>${course.courseCode}</td>
                            <td>${course.courseName}</td>
                            <td>${course.credits}</td>
                            <td>${course.semester}</td>
                            <td>${course.instructor}</td>
                            <td class="grade-${course.grade.toLowerCase()}">${course.grade}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    }

    async loadAllStudents() {
        try {
            const response = await fetch('/api/students');
            const result = await response.json();

            if (result.success) {
                this.displayAllStudents(result.data);
                document.getElementById('totalStudents').textContent = result.total;
            }
        } catch (error) {
            console.error('Loading student list error:', error);
        }
    }

    displayAllStudents(students) {
        const container = document.getElementById('studentsGrid');
        
        container.innerHTML = students.map(student => `
            <div class="student-card" data-student-id="${student.id}">
                <div class="student-basic">
                    <div class="student-id">${student.id}</div>
                    <div class="student-name">${student.name}</div>
                </div>
                <div class="student-info">
                    <div class="info-item">
                        <span class="info-label">English Name</span>
                        <span class="info-value">${student.englishName}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">Faculty</span>
                        <span class="info-value">${student.faculty}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">Major</span>
                        <span class="info-value">${student.major}</span>
                    </div>
                </div>
            </div>
        `).join('');

        // Add click event
        container.querySelectorAll('.student-card').forEach(card => {
            card.addEventListener('click', () => {
                this.showStudentDetail(card.dataset.studentId);
            });
        });
    }

    showSearchResults() {
        this.showElement('resultsSection');
        this.hideElement('detailSection');
        document.getElementById('searchInput').focus();
    }

    showElement(elementId) {
        document.getElementById(elementId).style.display = 'block';
    }

    hideElement(elementId) {
        document.getElementById(elementId).style.display = 'none';
    }

    showLoading(containerId, message = 'Loading...') {
        document.getElementById(containerId).innerHTML = `
            <div class="loading">
                <div class="loading-spinner"></div>
                ${message}
            </div>
        `;
    }

    showMessage(message, type = 'info') {
        // You can implement message notification functionality here
        alert(`${type.toUpperCase()}: ${message}`);
    }
}

// Initialize application
document.addEventListener('DOMContentLoaded', () => {
    new StudentPortal();
});
<<<<<<< HEAD
// Enhance search function - add search history
=======
// Add at the end of the file, before the StudentPortal class\class SearchHistory {
>>>>>>> main
class SearchHistory {
    constructor() {
        this.history = JSON.parse(localStorage.getItem('searchHistory')) || [];
        this.init();
    }

    init() {
<<<<<<< HEAD
        // Search history function
        console.log('Search history function loaded');
=======
        // You can initialize search history UI here
        console.log('Search history feature loaded, history records:', this.history);
>>>>>>> main
    }

    addToHistory(searchTerm) {
        if (searchTerm && !this.history.includes(searchTerm)) {
            this.history.unshift(searchTerm);
<<<<<<< HEAD
            this.history = this.history.slice(0, 5); 
            localStorage.setItem('searchHistory', JSON.stringify(this.history));
        }
    }
}

=======
            this.history = this.history.slice(0, 5); // Keep only the latest 5 records
            localStorage.setItem('searchHistory', JSON.stringify(this.history));
            this.displayHistory();
        }
    }

    displayHistory() {
        // In a real project, this would update the UI to display search history
        console.log('Updating search history display:', this.history);
    }

    getHistory() {
        return this.history;
    }
}

// Use search history in the StudentPortal class
class StudentPortal {
    constructor() {
        this.searchHistory = new SearchHistory();
        this.init();
    }

    init() {
        this.bindEvents();
        this.loadAllStudents();
        console.log('Search history:', this.searchHistory.getHistory());
    }

    // Add search history in handleSearch method
    async handleSearch(e) {
        if (e) e.preventDefault();
        
        const searchTerm = document.getElementById('searchInput').value.trim();
        
        // Frontend validation
        if (!searchTerm) {
            this.showMessage('Please enter search keyword', 'error');
            return;
        }

        try {
            this.showLoading(true);
            const response = await fetch(`/api/students/search?q=${encodeURIComponent(searchTerm)}`);
            const result = await response.json();

            if (result.success) {
                // Add to search history
                this.searchHistory.addToHistory(searchTerm);
                this.displaySearchResults(result.data, result.searchTerm);
            } else {
                this.showMessage(result.message, 'error');
            }
        } catch (error) {
            console.error('Search error:', error);
            this.showMessage('Search failed, please check your network connection', 'error');
        } finally {
            this.showLoading(false);
        }
    }

}
>>>>>>> main
// 搜索历史功能 - feature分支专属
