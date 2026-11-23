import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useGroups } from '../hooks/useGroups';
import { useAssignments } from '../hooks/useAssignments';
import { Layout } from '../components/shared/Layout';
import { Sidebar, NavTab } from '../components/shared/Sidebar';
import { HeroSection } from '../components/sections/HeroSection';
import { StudentDashboardSection } from '../components/sections/StudentDashboardSection';
import { AdminDashboardSection } from '../components/sections/AdminDashboardSection';
import { UserCard } from '../components/blocks/UserCard';
import { Modal } from '../components/ui/Modal';
import { CreateGroupForm } from '../forms/CreateGroupForm';
import { InviteMemberForm } from '../forms/InviteMemberForm';
import { CreateAssignmentForm } from '../forms/CreateAssignmentForm';
import { PageLoader } from '../components/shared/PageLoader';
import { Group } from '../data/mockGroups';
import { CreateGroupFormData, InviteMemberFormData } from '../schemas/group.schema';
import { CreateAssignmentFormData } from '../schemas/assignment.schema';

export const App: React.FC = () => {
  const {
    currentUser,
    allUsers,
    switchUser,
    resetAllData,
    isAdmin,
    isLoading: isAuthLoading,
  } = useAuth();

  const {
    groups,
    userGroup,
    createGroup,
    inviteMember,
  } = useGroups(currentUser);

  const {
    assignments,
    visibleAssignments,
    submissions,
    groupSubmissionsMap,
    groupStats,
    confirmSubmission,
    createAssignment,
  } = useAssignments(currentUser, userGroup);

  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');

  // Modal Dialogs State
  const [isCreateGroupOpen, setIsCreateGroupOpen] = useState(false);
  const [inviteGroupTarget, setInviteGroupTarget] = useState<Group | null>(null);
  const [isCreateAssignmentOpen, setIsCreateAssignmentOpen] = useState(false);
  const [isSubmittingForm, setIsSubmittingForm] = useState(false);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  const showNotification = (msg: string) => {
    setActionNotice(msg);
    setTimeout(() => setActionNotice(null), 4000);
  };

  // Handle Form Submissions
  const handleCreateGroupSubmit = async (data: CreateGroupFormData) => {
    setIsSubmittingForm(true);
    try {
      const newGroup = await createGroup(data.name);
      setIsCreateGroupOpen(false);
      showNotification(`Group "${newGroup.name}" created successfully!`);
    } catch (err: any) {
      alert(err.message || 'Error creating group');
    } finally {
      setIsSubmittingForm(false);
    }
  };

  const handleInviteMemberSubmit = async (data: InviteMemberFormData) => {
    if (!inviteGroupTarget) return;
    setIsSubmittingForm(true);
    try {
      await inviteMember(inviteGroupTarget.id, data.studentIdentifier);
      setInviteGroupTarget(null);
      showNotification(`Member added to ${inviteGroupTarget.name}!`);
    } catch (err: any) {
      alert(err.message || 'Error adding member');
    } finally {
      setIsSubmittingForm(false);
    }
  };

  const handleCreateAssignmentSubmit = async (data: CreateAssignmentFormData) => {
    if (!currentUser) return;
    setIsSubmittingForm(true);
    try {
      const newAsg = await createAssignment({
        title: data.title,
        description: data.description,
        dueDate: data.dueDate,
        oneDriveUrl: data.oneDriveUrl,
        createdBy: currentUser.id,
        creatorName: currentUser.name,
        assignedTo: data.assignedTo,
      });
      setIsCreateAssignmentOpen(false);
      showNotification(`Assignment "${newAsg.title}" created successfully!`);
    } catch (err: any) {
      alert(err.message || 'Error creating assignment');
    } finally {
      setIsSubmittingForm(false);
    }
  };

  if (isAuthLoading || !currentUser) {
    return <PageLoader />;
  }

  return (
    <Layout
      currentUser={currentUser}
      onResetData={resetAllData}
      onSelectUser={switchUser}
      allUsers={allUsers}
    >
      {/* Toast Notification Banner */}
      {actionNotice && (
        <div className="mb-4 p-3 rounded-xl bg-success text-white font-medium text-fs-sm flex items-center justify-between shadow-md transition-all">
          <span>{actionNotice}</span>
          <button
            onClick={() => setActionNotice(null)}
            className="text-white hover:opacity-80 text-fs-xs font-bold px-2 py-0.5 rounded cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* Top Profile Card with Quick Identity Switch */}
      <div className="mb-6">
        <UserCard
          user={currentUser}
          onSwitchUser={switchUser}
          allUsers={allUsers}
        />
      </div>

      {/* Hero Welcome Banner */}
      <HeroSection
        currentUser={currentUser}
        userGroup={userGroup}
        isAdmin={isAdmin}
        onCreateGroup={() => setIsCreateGroupOpen(true)}
        onCreateAssignment={() => setIsCreateAssignmentOpen(true)}
      />

      {/* Main Tab Navigation */}
      <div className="mb-6">
        <Sidebar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          isAdmin={isAdmin}
        />
      </div>

      {/* Role-Based Dashboard View */}
      {isAdmin ? (
        <AdminDashboardSection
          groups={groups}
          assignments={assignments}
          submissions={submissions}
          onOpenCreateAssignmentModal={() => setIsCreateAssignmentOpen(true)}
          onOpenInviteMemberModal={(g) => setInviteGroupTarget(g)}
          filterTab={activeTab === 'dashboard' ? 'all' : activeTab}
        />
      ) : (
        <StudentDashboardSection
          currentUser={currentUser}
          userGroup={userGroup}
          groups={groups}
          assignments={visibleAssignments}
          groupSubmissionsMap={groupSubmissionsMap}
          groupStats={groupStats}
          onOpenCreateGroupModal={() => setIsCreateGroupOpen(true)}
          onOpenInviteMemberModal={(g) => setInviteGroupTarget(g)}
          onConfirmSubmission={async (asgId, notes) => {
            await confirmSubmission(asgId, notes);
            showNotification('Submission confirmed and recorded on OneDrive!');
          }}
          filterTab={activeTab === 'dashboard' ? 'all' : activeTab === 'groups' ? 'groups' : 'assignments'}
        />
      )}

      {/* Modal: Create Group */}
      <Modal
        isOpen={isCreateGroupOpen}
        onClose={() => setIsCreateGroupOpen(false)}
        title="Form a New Project Group"
        description="Create your team to collaborate and submit course deliverables"
      >
        <CreateGroupForm
          onSubmit={handleCreateGroupSubmit}
          onCancel={() => setIsCreateGroupOpen(false)}
          isLoading={isSubmittingForm}
        />
      </Modal>

      {/* Modal: Add Member */}
      <Modal
        isOpen={Boolean(inviteGroupTarget)}
        onClose={() => setInviteGroupTarget(null)}
        title="Invite Student to Team"
        description="Add a classmate by their student ID or college email"
      >
        {inviteGroupTarget && (
          <InviteMemberForm
            groupName={inviteGroupTarget.name}
            onSubmit={handleInviteMemberSubmit}
            onCancel={() => setInviteGroupTarget(null)}
            isLoading={isSubmittingForm}
          />
        )}
      </Modal>

      {/* Modal: Create Assignment (Admin) */}
      <Modal
        isOpen={isCreateAssignmentOpen}
        onClose={() => setIsCreateAssignmentOpen(false)}
        title="Create Course Assignment"
        description="Publish a new deliverable with OneDrive link and deadline"
        maxWidth="lg"
      >
        <CreateAssignmentForm
          groups={groups}
          onSubmit={handleCreateAssignmentSubmit}
          onCancel={() => setIsCreateAssignmentOpen(false)}
          isLoading={isSubmittingForm}
        />
      </Modal>
    </Layout>
  );
};

export default App;
