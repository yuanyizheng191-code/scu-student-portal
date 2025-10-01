const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Static file serving - adapted for Vercel
app.use(express.static(path.join(__dirname, '../client')));

// Mock student data
const students = [
  {
    id: '12345678',
    name: 'Zhang San',
    englishName: 'Zhang San',
    email: 'zhangsan@student.scu.edu.au',
    faculty: 'School of Information Technology',
    major: 'Software Engineering',
    enrollmentYear: 2023,
    phone: '13800138000',
    status: 'Enrolled'
  },
  {
    id: '87654321',
    name: 'Li Si',
    englishName: 'Li Si',
    email: 'lisi@student.scu.edu.au',
    faculty: 'Business School',
    major: 'International Trade',
    enrollmentYear: 2023,
    phone: '13900139000',
    status: 'Enrolled'
  },
  {
    id: '23456789',
    name: 'Wang Wu',
    englishName: 'Wang Wu',
    email: 'wangwu@student.scu.edu.au',
    faculty: 'Engineering School',
    major: 'Mechanical Engineering',
    enrollmentYear: 2022,
    phone: '13700137000',
    status: 'Enrolled'
  },
  {
    id: '34567890',
    name: 'Zhao Liu',
    englishName: 'Zhao Liu',
    email: 'zhaoliu@student.scu.edu.au',
    faculty: 'Medical School',
    major: 'Clinical Medicine',
    enrollmentYear: 2024,
    phone: '13600136000',
    status: 'Enrolled'
  }
];

const courses = [
  {
    studentId: '12345678',
    courseCode: 'ISYS3001',
    courseName: 'Managing Software Development',
    credits: 10,
    grade: 'HD',
    semester: '2025S1',
    instructor: 'Dr. Smith'
  },
  {
    studentId: '12345678',
    courseCode: 'COMP2001',
    courseName: 'Data Structures',
    credits: 10,
    grade: 'D',
    semester: '2025S1',
    instructor: 'Prof. Johnson'
  },
  {
    studentId: '87654321',
    courseCode: 'BUSN1001',
    courseName: 'Business Foundation',
    credits: 10,
    grade: 'C',
    semester: '2025S1',
    instructor: 'Dr. Brown'
  },
  {
    studentId: '23456789',
    courseCode: 'ENGR2001',
    courseName: 'Mechanical Design',
    credits: 10,
    grade: 'D',
    semester: '2025S1',
    instructor: 'Prof. Wilson'
  },
  {
    studentId: '34567890',
    courseCode: 'MED1001',
    courseName: 'Anatomy',
    credits: 10,
    grade: 'HD',
    semester: '2025S1',
    instructor: 'Dr. Taylor'
  }
];

// API Information endpoint
app.get('/api/info', (req, res) => {
  res.json({
    name: 'SCU Student Portal API',
    version: '1.0.0',
    description: 'Student Information Query System API',
    environment: process.env.NODE_ENV || 'development',
    totalStudents: students.length,
    totalCourses: courses.length
  });
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    totalStudents: students.length,
    environment: process.env.NODE_ENV || 'development',
    server: 'SCU Student Portal API'
  });
});

// Get all students list
app.get('/api/students', (req, res) => {
  res.json({ 
    success: true, 
    data: students,
    total: students.length
  });
});

// Search students by ID or name
app.get('/api/students/search', (req, res) => {
  const { q } = req.query;
  
  if (!q) {
    return res.json({ 
      success: false, 
      message: 'Please enter search keyword' 
    });
  }

  const searchTerm = q.toLowerCase();
  const results = students.filter(student => 
    student.id.includes(searchTerm) ||
    student.name.toLowerCase().includes(searchTerm) ||
    student.englishName.toLowerCase().includes(searchTerm)
  );

  res.json({
    success: true,
    data: results,
    total: results.length,
    searchTerm: q
  });
});

// Get student details by ID
app.get('/api/student/:id', (req, res) => {
  const student = students.find(s => s.id === req.params.id);
  
  if (student) {
    res.json({ success: true, data: student });
  } else {
    res.json({ success: false, message: 'Student information does not exist' });
  }
});

// Get course information by student ID
app.get('/api/courses/:studentId', (req, res) => {
  const studentCourses = courses.filter(c => c.studentId === req.params.studentId);
  res.json({ 
    success: true, 
    data: studentCourses,
    total: studentCourses.length
  });
});

// Get all courses
app.get('/api/courses', (req, res) => {
  res.json({
    success: true,
    data: courses,
    total: courses.length
  });
});

// Home page route - serve the main application
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/index.html'));
});

// Catch-all route for client-side routing (for Vercel SPA support)
app.get('*', (req, res) => {
  // If it's an API route that doesn't exist
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ 
      success: false, 
      message: 'API endpoint not found' 
    });
  }
  
  // For all other routes, serve the index.html for client-side routing
  res.sendFile(path.join(__dirname, '../client/index.html'));
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Server Error:', err);
  res.status(500).json({ 
    success: false, 
    message: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : err.message 
  });
});

// Start server only in development environment
// In production, Vercel will handle the serverless function
if (process.env.NODE_ENV !== 'production') {
  app.listen(PORT, () => {
    console.log(`🎓 Student Information System running on http://localhost:${PORT}`);
    console.log(`📊 Health check: http://localhost:${PORT}/health`);
    console.log(`🔍 Search API: http://localhost:${PORT}/api/students/search?q=keyword`);
    console.log(`📚 API Info: http://localhost:${PORT}/api/info`);
    console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
  });
}

// Export the app for Vercel serverless functions
module.exports = app;