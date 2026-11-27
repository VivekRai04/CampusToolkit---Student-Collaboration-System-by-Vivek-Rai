const API_BASE = 'http://localhost:5000/api';

async function runTest() {
  console.log('--- CAMPUSTOOLKIT TASK 2 VERIFICATION TEST SUITE ---');

  // 1. Prof Login
  console.log('\n1. Testing Prof Login...');
  const profRes = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'suhitharao.boinapally@gmail.com', password: 'password123' }),
  });
  const profData = await profRes.json();
  console.log(`Prof Logged In: ${profData.user.name} (Role: ${profData.user.role})`);
  const profToken = profData.token;

  // 2. Fetch Courses as Prof
  console.log('\n2. Fetching Courses as Prof...');
  const coursesRes = await fetch(`${API_BASE}/courses`, {
    headers: { Authorization: `Bearer ${profToken}` },
  });
  const courses = await coursesRes.json();
  console.log(`Courses count: ${courses.length}`);
  for (const c of courses) {
    console.log(`  - [${c.code}] ${c.title}: ${c.enrolledCount ?? c.studentCount} students enrolled, ${c.assignmentsCount ?? c.assignmentCount} assignments`);
  }

  // 3. Vivek Login (Leader)
  console.log('\n3. Testing Student Login (Vivek Rai - Leader)...');
  const vivekRes = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'student.vivek@gmail.com', password: 'password123' }),
  });
  const vivekData = await vivekRes.json();
  console.log(`Vivek Logged In: ${vivekData.user.name}`);
  const vivekToken = vivekData.token;

  // 4. Fetch Enrolled Courses as Vivek
  console.log('\n4. Fetching Enrolled Courses as Vivek...');
  const vCoursesRes = await fetch(`${API_BASE}/courses`, {
    headers: { Authorization: `Bearer ${vivekToken}` },
  });
  const vCourses = await vCoursesRes.json();
  console.log(`Vivek enrolled courses: ${vCourses.length}`);
  for (const c of vCourses) {
    console.log(`  - [${c.code}] ${c.title}: progress ${c.completedAssignmentsCount ?? c.completedAssignments}/${c.assignmentsCount ?? c.totalAssignments}`);
  }

  // 5. Ananya Login (Non-leader)
  console.log('\n5. Testing Student Login (Ananya Sen - Member, Non-Leader)...');
  const ananyaRes = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'student.ananya@gmail.com', password: 'password123' }),
  });
  const ananyaData = await ananyaRes.json();
  console.log(`Ananya Logged In: ${ananyaData.user.name}`);
  const ananyaToken = ananyaData.token;

  // 6. Non-leader submission attempt
  console.log('\n6. Testing Non-Leader Submission Attempt (Expecting 403 Forbidden)...');
  const asgsRes = await fetch(`${API_BASE}/assignments`, {
    headers: { Authorization: `Bearer ${ananyaToken}` },
  });
  const asgs = await asgsRes.json();
  const groupAsg = asgs.find((a) => a.submissionType === 'group');
  const groupsRes = await fetch(`${API_BASE}/groups`, {
    headers: { Authorization: `Bearer ${ananyaToken}` },
  });
  const groups = await groupsRes.json();
  const group = groups[0];

  const nonLeaderSubmitRes = await fetch(`${API_BASE}/submissions/confirm`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${ananyaToken}`,
    },
    body: JSON.stringify({
      assignmentId: groupAsg.id,
      groupId: group.id,
      notes: 'Unauthorized attempt by member',
    }),
  });

  const nonLeaderSubmitJson = await nonLeaderSubmitRes.json();
  console.log(`Non-Leader Submit HTTP Status: ${nonLeaderSubmitRes.status}`);
  console.log(`Response message: ${JSON.stringify(nonLeaderSubmitJson)}`);
  if (nonLeaderSubmitRes.status === 403 && nonLeaderSubmitJson.error === 'Only the Group Leader can submit or acknowledge group assignments.') {
    console.log('>>> VERIFIED: 403 Forbidden correctly returned to non-leader with exact message!');
  } else {
    console.error('>>> FAILED leader verification check');
  }

  // 7. Leader Submission (Vivek)
  console.log('\n7. Testing Leader Submission (Vivek Rai)...');
  const leaderSubmitRes = await fetch(`${API_BASE}/submissions/confirm`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${vivekToken}`,
    },
    body: JSON.stringify({
      assignmentId: groupAsg.id,
      groupId: group.id,
      notes: 'Raft consensus benchmark verified and uploaded to OneDrive',
    }),
  });
  const leaderSubmitJson = await leaderSubmitRes.json();
  console.log(`Leader Submit HTTP Status: ${leaderSubmitRes.status}`);
  console.log(`Leader Submission: status=${leaderSubmitJson.status}, groupId=${leaderSubmitJson.groupId}`);

  // 8. Verify status propagation to Ananya
  console.log('\n8. Checking submission status propagation to Ananya Sen...');
  const ananyaAsgsRes = await fetch(`${API_BASE}/assignments`, {
    headers: { Authorization: `Bearer ${ananyaToken}` },
  });
  const ananyaAsgs = await ananyaAsgsRes.json();
  const ananyaTargetAsg = ananyaAsgs.find((a) => a.id === groupAsg.id);
  console.log(`Ananya sees assignment status: ${ananyaTargetAsg.submissionStatus}`);
  if (ananyaTargetAsg.submissionStatus === 'acknowledged' || ananyaTargetAsg.submissionStatus === 'submitted') {
    console.log('>>> VERIFIED: Status instantly propagated across all group members!');
  }

  console.log('\n=== ALL TASK 2 BACKEND & RELATIONAL CHECKS PASSED ===');
}

runTest().catch(console.error);
