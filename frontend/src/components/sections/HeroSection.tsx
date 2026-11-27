import React from 'react';
import { User } from '../../data/mockUsers';
import { Group } from '../../data/mockGroups';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Shield, GraduationCap, Users, PlusCircle, Sparkles } from 'lucide-react';

export interface HeroSectionProps {
  currentUser: User;
  userGroup: Group | null;
  isAdmin: boolean;
  onCreateGroup?: () => void;
  onCreateAssignment?: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  currentUser,
  userGroup,
  isAdmin,
  onCreateGroup,
  onCreateAssignment,
}) => {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary to-primary-dark text-white p-6 sm:p-8 shadow-md mb-6">
      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-xs text-xs font-semibold text-white/95">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Welcome to CampusToolkit Learning Management Platform</span>
          </div>

          <h1 className="text-fs-3xl font-black tracking-tight leading-tight">
            Hello, {currentUser.name}!
          </h1>

          <p className="text-fs-sm text-blue-100 leading-relaxed">
            {isAdmin
              ? 'Manage course assignments, target specific student project groups, and audit two-step OneDrive submission verifications in real time.'
              : userGroup
              ? `You are collaborating in group "${userGroup.name}" with ${userGroup.members.length} team members. Check assignments below and confirm your group uploads.`
              : 'You have not joined or formed a team yet. Form a project team to start collaborating and submitting assignments.'}
          </p>

          <div className="flex items-center gap-3 pt-1 flex-wrap">
            <Badge variant="neutral" className="bg-white/20 text-white border-white/20">
              {isAdmin ? <Shield className="w-3.5 h-3.5" /> : <GraduationCap className="w-3.5 h-3.5" />}
              {isAdmin ? 'Professor View' : 'Student View'}
            </Badge>

            {!isAdmin && userGroup && (
              <Badge variant="neutral" className="bg-white/20 text-white border-white/20">
                <Users className="w-3.5 h-3.5" />
                {userGroup.name}
              </Badge>
            )}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3">
          {isAdmin ? (
            <Button
              variant="outline"
              size="lg"
              onClick={onCreateAssignment}
              className="bg-white text-primary hover:bg-blue-50 border-white font-bold w-full sm:w-auto shadow-md"
            >
              <PlusCircle className="w-4 h-4" />
              New Assignment
            </Button>
          ) : !userGroup ? (
            <Button
              variant="outline"
              size="lg"
              onClick={onCreateGroup}
              className="bg-white text-primary hover:bg-blue-50 border-white font-bold w-full sm:w-auto shadow-md"
            >
              <Users className="w-4 h-4" />
              Create My Group
            </Button>
          ) : null}
        </div>
      </div>

      {/* Subtle decorative background circles */}
      <div className="absolute -top-12 -right-12 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute -bottom-16 -left-12 w-64 h-64 bg-secondary/20 rounded-full blur-2xl pointer-events-none" />
    </div>
  );
};
