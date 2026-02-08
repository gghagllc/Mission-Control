#!/usr/bin/env node

// Test script to add sample data via the APIs

const API_BASE = 'http://localhost:3000/api'

async function makeRequest(endpoint, method = 'GET', data = null) {
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
    },
  }
  
  if (data) {
    options.body = JSON.stringify(data)
  }

  try {
    const response = await fetch(`${API_BASE}${endpoint}`, options)
    const result = await response.json()
    console.log(`${method} ${endpoint}:`, result)
    return result
  } catch (error) {
    console.error(`Error ${method} ${endpoint}:`, error.message)
    return null
  }
}

async function createTestData() {
  console.log('Creating test data...\n')

  // Test Activities
  console.log('=== TESTING ACTIVITIES ===')
  await makeRequest('/activities', 'POST', {
    action: 'TASK_CREATED',
    description: 'Created test task for Phase C testing',
    tags: ['test', 'task', 'phase-c'],
    metadata: { source: 'test-script' }
  })

  await makeRequest('/activities', 'POST', {
    action: 'FILE_ACCESSED',
    description: 'Opened mission-control documentation',
    tags: ['file', 'documentation'],
    metadata: { source: 'test-script' }
  })

  await makeRequest('/activities', 'POST', {
    action: 'EMAIL_SENT',
    description: 'Sent project update to team',
    tags: ['email', 'communication', 'team'],
    metadata: { source: 'test-script' }
  })

  // Test Tasks
  console.log('\n=== TESTING TASKS ===')
  await makeRequest('/tasks', 'POST', {
    title: 'Complete Phase C Implementation',
    description: 'Wire backend to frontend components and add net worth tracking',
    dueDate: Date.now() + (24 * 60 * 60 * 1000), // Tomorrow
    priority: 'high'
  })

  await makeRequest('/tasks', 'POST', {
    title: 'Test all API endpoints',
    description: 'Verify that all APIs are working correctly',
    dueDate: Date.now() + (2 * 24 * 60 * 60 * 1000), // Day after tomorrow
    priority: 'medium'
  })

  await makeRequest('/tasks', 'POST', {
    title: 'Write Phase C documentation',
    description: 'Document the implementation and testing process',
    dueDate: Date.now() + (3 * 24 * 60 * 60 * 1000), // 3 days from now
    priority: 'low'
  })

  // Test Accounts
  console.log('\n=== TESTING ACCOUNTS ===')
  await makeRequest('/accounts', 'POST', {
    name: 'Test Checking Account',
    type: 'checking',
    balance: 5000
  })

  await makeRequest('/accounts', 'POST', {
    name: 'Test Savings Account',
    type: 'savings',
    balance: 15000
  })

  await makeRequest('/accounts', 'POST', {
    name: 'Test 401k',
    type: 'retirement',
    balance: 125000
  })

  await makeRequest('/accounts', 'POST', {
    name: 'Test Brokerage',
    type: 'brokerage',
    balance: 75000
  })

  await makeRequest('/accounts', 'POST', {
    name: 'Test Crypto',
    type: 'crypto',
    balance: 25000
  })

  // Create a manual net worth snapshot
  console.log('\n=== TESTING NET WORTH SNAPSHOT ===')
  await makeRequest('/networth', 'POST', {
    action: 'snapshot'
  })

  // Verify data
  console.log('\n=== VERIFYING DATA ===')
  await makeRequest('/activities?limit=5')
  await makeRequest('/tasks')
  await makeRequest('/accounts')
  await makeRequest('/networth')
  await makeRequest('/networth?action=history')

  console.log('\nTest data creation complete!')
}

// Run the test
createTestData().catch(console.error)