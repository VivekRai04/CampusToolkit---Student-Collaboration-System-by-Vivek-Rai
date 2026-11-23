import React from 'react';
import { Badge } from '../ui/Badge';
import { CheckCircle2, Clock, AlertCircle } from 'lucide-react';

export interface StatusBadgeProps {
  status: 'submitted' | 'pending' | 'overdue';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  switch (status) {
    case 'submitted':
      return (
        <Badge variant="success">
          <CheckCircle2 className="w-3.5 h-3.5" />
          Submitted
        </Badge>
      );
    case 'overdue':
      return (
        <Badge variant="danger">
          <AlertCircle className="w-3.5 h-3.5" />
          Overdue
        </Badge>
      );
    case 'pending':
    default:
      return (
        <Badge variant="warning">
          <Clock className="w-3.5 h-3.5" />
          Pending
        </Badge>
      );
  }
};
