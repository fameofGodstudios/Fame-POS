
import { User, Tenant, TenantType } from '../types';
import { SAMPLE_USERS, SAMPLE_TENANTS } from '../constants';

/**
 * Simulates a secure backend authentication endpoint.
 * In production, this would be an API call (e.g., axios.post('/api/login')).
 * Passwords should never be checked on the client-side in a real application.
 */
export const authenticateUser = async (email: string, password: string): Promise<{ user: User, tenant: Tenant } | null> => {
  // Simulate network latency (timing attack mitigation)
  const delay = Math.floor(Math.random() * 500) + 500;
  await new Promise(resolve => setTimeout(resolve, delay));

  const normalizedEmail = email.toLowerCase().trim();
  
  // 1. Find User
  const user = SAMPLE_USERS.find(u => u.email.toLowerCase() === normalizedEmail);
  if (!user) return null;

  // 2. Verify Password (Simulated Hash Check)
  // In a real app, use bcrypt.compare(password, user.hash) on the server.
  // We accept specific demo passwords for testing purposes.
  const isValid = password === 'password' || password === 'admin123';
  if (!isValid) return null;

  // 3. Resolve Tenant
  let tenant: Tenant | undefined;
  
  if (user.tenantId === 'system') {
      tenant = { 
        id: 'system', 
        name: 'FameHQ', 
        type: TenantType.SYSTEM, 
        subscriptionPlan: 'Enterprise', 
        currency: '$', 
        subscription: { 
            planId: 'enterprise',
            status: 'active',
            startDate: '2020-01-01',
            currentPeriodEnd: '2099-12-31'
        } 
      };
  } else {
      tenant = SAMPLE_TENANTS.find(t => t.id === user.tenantId);
  }

  if (!tenant) return null;

  return { user, tenant };
};
