export type UserRole = 'donor' | 'recipient' | 'admin';

export interface UserProfile {
  uid: string;
  email: string;
  displayName?: string;
  role: UserRole;
  organizationName?: string;
  location?: {
    lat: number;
    lng: number;
    address: string;
  };
  createdAt: string;
}

export interface Donation {
  id: string;
  donorId: string;
  foodType: string;
  quantity: string;
  expiryDate: string;
  collectionInstructions?: string;
  imageUrl?: string;
  status: 'available' | 'matched' | 'collected' | 'expired';
  location: {
    lat: number;
    lng: number;
    address: string;
  };
  aiAnalysis?: {
    detectedType: string;
    estimatedQuantity: string;
    freshnessScore: number;
  };
  createdAt: string;
}

export interface Match {
  id: string;
  donationId: string;
  donorId: string;
  recipientId: string;
  status: 'pending' | 'accepted' | 'completed' | 'cancelled';
  createdAt: string;
}
