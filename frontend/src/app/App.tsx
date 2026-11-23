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
import { Card } from '../components/ui/Card';
import { LoginForm } from '../forms/LoginForm';
import { CreateGroupForm } from '../forms/CreateGroupForm';
import { InviteMemberForm } from '../forms/InviteMemberForm';
import { CreateAssignmentForm } from '../forms/CreateAssignmentForm';
import { CreateStudentForm } from '../forms/CreateStudentForm';
import { ChangePasswordForm } from '../forms/ChangePasswordForm';
import { EditProfileForm } from '../forms/EditProfileForm';
import { PageLoader } from '../components/shared/PageLoader';
import { Group } from '../data/mockGroups';
import { api } from '../utils/api';
import { CreateGroupFormData, InviteMemberFormData } from '../schemas/group.schema';
import { CreateAssignmentFormData } from '../schemas/assignment.schema';
import {
  CreateStudentFormData,
  ChangePasswordFormData,
  EditProfileFormData,
  LoginFormData,
} from '../schemas/auth.schema';
import { Layers } from 'lucide-react';

export const App: React.FC = () => {
  const {
    currentUser,
    allUsers,
    login,
    logout,
    createStudent,
    changePassword,
    updateProfile,
    resetAllData,
    isAdmin,
    isLoading: isAuthLoading,
  } = useAuth();

  const {
    groups,
    userGroup,
    createGroup,
    inviteMember,
    deleteGroup,
  } = useGroups(currentUser);

  const {
    assignments,
    visibleAssignments,
    submissions,
    groupSubmissionsMap,
    groupStats,
    confirmSubmission,
    createAssignment,
    deleteAssignment,
  } = useAssignments(currentUser, userGroup, allUsers);

  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');

  // Modals state
  const [isCreateGroupOpen, setIsCreateGroupOpen] = useState(false);
  const [inviteGroupTarget, setInviteGroupTarget] = useState<Group | null>(null);
  const [isCreateAssignmentOpen, setIsCreateAssignmentOpen] = useState(false);
  const [isCreateStudentOpen, setIsCreateStudentOpen] = useState(false);
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [isSubmittingForm, setIsSubmittingForm] = useState(false);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  const showNotification = (msg: string) => {
    setActionNotice(msg);
    setTimeout(() => setActionNotice(null), 4000);
  };

  const handleLoginSubmit = async (data: LoginFormData) => {
    await login(data.email, data.password);
    showNotification('Welcome back! Successfully signed in.');
  };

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

  const handleDissolveGroup = async (group: Group) => {
    if (!window.confirm(`Are you sure you want to dissolve "${group.name}"? This will allow all group members to join or create another group.`)) {
      return;
    }
    try {
      await deleteGroup(group.id);
      showNotification(`Group "${group.name}" has been dissolved.`);
    } catch (err: any) {
      alert(err.message || 'Failed to dissolve group');
    }
  };

  const handleCreateAssignmentSubmit = async (data: CreateAssignmentFormData) => {
    if (!currentUser) return;
    setIsSubmittingForm(true);
    try {
      const isoDueDate = !isNaN(Date.parse(data.dueDate))
        ? new Date(data.dueDate).toISOString()
        : data.dueDate;
      const newAsg = await createAssignment({
        title: data.title,
        description: data.description,
        dueDate: isoDueDate,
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

  const handleDeleteAssignment = async (id: string, title: string) => {
    if (!window.confirm(`Are you sure you want to delete assignment "${title}"? This will also remove any student submissions associated with it.`)) {
      return;
    }
    try {
      await deleteAssignment(id);
      showNotification(`Assignment "${title}" has been deleted.`);
    } catch (err: any) {
      alert(err.message || 'Failed to delete assignment');
    }
  };

  const handleCreateStudentSubmit = async (data: CreateStudentFormData) => {
    setIsSubmittingForm(true);
    try {
      const newStudent = await createStudent(data);
      setIsCreateStudentOpen(false);
      showNotification(`Student account for ${newStudent.name} created!`);
    } catch (err: any) {
      alert(err.message || 'Error creating student account');
    } finally {
      setIsSubmittingForm(false);
    }
  };

  const handleChangePasswordSubmit = async (data: ChangePasswordFormData) => {
    setIsSubmittingForm(true);
    try {
      await changePassword(data.currentPassword, data.newPassword);
      setIsChangePasswordOpen(false);
      showNotification('Your password has been changed successfully!');
    } catch (err: any) {
      alert(err.message || 'Failed to change password');
    } finally {
      setIsSubmittingForm(false);
    }
  };

  const handleEditProfileSubmit = async (data: EditProfileFormData) => {
    if (!currentUser) return;
    setIsSubmittingForm(true);
    try {
      const updatedUser = await updateProfile(data.name);
      setIsEditProfileOpen(false);
      showNotification(`Profile name updated to "${updatedUser.name}"!`);
    } catch (err: any) {
      alert(err.message || 'Failed to update profile name');
    } finally {
      setIsSubmittingForm(false);
    }
  };

  if (isAuthLoading) {
    return <PageLoader />;
  }

  // If user is not logged in, show dedicated Login View
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-background flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
          <div className="w-12 h-12 rounded-2xl bg-primary text-white mx-auto flex items-center justify-center font-black shadow-md mb-3">
            <Layers className="w-7 h-7" />
          </div>
          <h2 className="text-fs-3xl font-black text-slate-900 tracking-tight">
            Joineazy Portal
          </h2>
          <p className="mt-1 text-fs-sm text-slate-500">
            Sign in to access your course milestones and group deliverables
          </p>
        </div>

        <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
          <Card className="shadow-lg border-border">
            <LoginForm
              onSubmit={handleLoginSubmit}
              isLoading={isAuthLoading}
            />
          </Card>
        </div>
      </div>
    );
  }

  return (
    <Layout
      currentUser={currentUser}
      onResetData={resetAllData}
      onLogout={logout}
      onOpenChangePassword={() => setIsChangePasswordOpen(true)}
      onOpenEditProfile={() => setIsEditProfileOpen(true)}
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

      {/* Top Profile Card */}
      <div className="mb-6">
        <UserCard
          user={currentUser}
          onOpenChangePassword={() => setIsChangePasswordOpen(true)}
          onOpenEditProfile={() => setIsEditProfileOpen(true)}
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
          allUsers={allUsers}
          onOpenCreateAssignmentModal={() => setIsCreateAssignmentOpen(true)}
          onOpenInviteMemberModal={(g) => setInviteGroupTarget(g)}
          onOpenCreateStudentModal={() => setIsCreateStudentOpen(true)}
          onDeleteAssignment={handleDeleteAssignment}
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
          onDissolveGroup={handleDissolveGroup}
          onConfirmSubmission={async (asgId, notes) => {
            await confirmSubmission(asgId, notes);
            showNotification('Submission confirmed and recorded on OneDrive!');
          }}
          filterTab={activeTab === 'dashboard' ? 'all' : activeTab === 'groups' ? 'groups' : 'assignments'}
        />
      )}

      {/* Modal: Change Password */}
      <Modal
        isOpen={isChangePasswordOpen}
        onClose={() => setIsChangePasswordOpen(false)}
        title="Change Password"
        description="Update your account credentials"
      >
        <ChangePasswordForm
          onSubmit={handleChangePasswordSubmit}
          onCancel={() => setIsChangePasswordOpen(false)}
          isLoading={isSubmittingForm}
        />
      </Modal>

      {/* Modal: Edit Name / Profile */}
      <Modal
        isOpen={isEditProfileOpen}
        onClose={() => setIsEditProfileOpen(false)}
        title="Edit Profile Name"
        description="Update your display name across the academic portal"
      >
        <EditProfileForm
          currentName={currentUser.name}
          role={currentUser.role}
          onSubmit={handleEditProfileSubmit}
          onCancel={() => setIsEditProfileOpen(false)}
          isLoading={isSubmittingForm}
        />
      </Modal>

      {/* Modal: Create Student Account (Admin only) */}
      <Modal
        isOpen={isCreateStudentOpen}
        onClose={() => setIsCreateStudentOpen(false)}
        title="Register New Student Account"
        description="Only Administrators can create student accounts. Provide their academic details and initial password."
        maxWidth="lg"
      >
        <CreateStudentForm
          onSubmit={handleCreateStudentSubmit}
          onCancel={() => setIsCreateStudentOpen(false)}
          isLoading={isSubmittingForm}
        />
      </Modal>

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
