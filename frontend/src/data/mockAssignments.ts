export interface Assignment {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  oneDriveUrl: string;
  createdBy: string;
  creatorName?: string;
  assignedTo: string; // 'all' or groupId
  createdAt: string;
}

export interface Submission {
  id: string;
  assignmentId: string;
  groupId: string;
  submittedBy: string;
  submittedByName: string;
  groupName?: string;
  assignmentTitle?: string;
  confirmedAt: string;
  oneDriveVerified: boolean;
  notes?: string;
}

export const mockAssignments: Assignment[] = [
  {
    id: 'd0000000-0000-0000-0000-000000000001',
    title: 'Milestone 1: Scalable Microservices Architecture Plan',
    description: 'Design and document the high-level cloud architecture, API schemas, and Postgres DB relationships for the Joineazy campus portal. Upload final architectural PDF to the OneDrive folder.',
    dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
    oneDriveUrl: 'https://onedrive.live.com/view.aspx?cid=joineazy-demo-folder-1',
    createdBy: 'a0000000-0000-0000-0000-000000000001',
    creatorName: 'Prof. Sharma',
    assignedTo: 'all',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'd0000000-0000-0000-0000-000000000002',
    title: 'Milestone 2: Relational Database Normalization & Query Tuning',
    description: 'Submit the BCNF normalization breakdown and query plan analysis report along with indexing recommendations for heavy student concurrency.',
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    oneDriveUrl: 'https://onedrive.live.com/view.aspx?cid=joineazy-demo-folder-2',
    createdBy: 'a0000000-0000-0000-0000-000000000001',
    creatorName: 'Prof. Sharma',
    assignedTo: 'all',
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'd0000000-0000-0000-0000-000000000003',
    title: 'Capstone Sprint: Advanced Authentication & Security Audit',
    description: 'Specialized security review, token rotation strategy, and role-based access control audit for selected capstone groups.',
    dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
    oneDriveUrl: 'https://onedrive.live.com/view.aspx?cid=joineazy-demo-folder-3',
    createdBy: 'a0000000-0000-0000-0000-000000000001',
    creatorName: 'Prof. Sharma',
    assignedTo: 'c0000000-0000-0000-0000-000000000001', // Targeted to CodeCraft Innovators
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

export const mockSubmissions: Submission[] = [
  {
    id: 'e0000000-0000-0000-0000-000000000001',
    assignmentId: 'd0000000-0000-0000-0000-000000000001',
    groupId: 'c0000000-0000-0000-0000-000000000001',
    submittedBy: 'b0000000-0000-0000-0000-000000000001',
    submittedByName: 'Vivek Sharma',
    groupName: 'CodeCraft Innovators',
    assignmentTitle: 'Milestone 1: Scalable Microservices Architecture Plan',
    confirmedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    oneDriveVerified: true,
    notes: 'Full architecture specification PDF uploaded to shared OneDrive folder.',
  },
];
