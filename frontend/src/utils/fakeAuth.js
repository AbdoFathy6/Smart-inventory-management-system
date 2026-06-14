import { login, register } from '../services/api';
const STORAGE_KEYS = ['user', 'currentUser', 'loggedInUser'];
function getStoredUserString() {
  return STORAGE_KEYS.map((key) => localStorage.getItem(key)).find(Boolean) || null;
}
export function getLoggedInUser() {
  const storedUser = getStoredUserString();
  if (!storedUser) return null;
  try {
    return JSON.parse(storedUser);
  } catch (err) {
    console.error('Failed to parse stored user', err);
    return null;
  }
}
function persistUserData(user, token) {
  localStorage.setItem('token', token);
  STORAGE_KEYS.forEach((key) => localStorage.setItem(key, JSON.stringify(user)));
}
export function logout() {
  localStorage.removeItem('token');
  STORAGE_KEYS.forEach((key) => localStorage.removeItem(key));
}
export async function loginUser(emailOrUsername, password) {
  const response = await login({ email: emailOrUsername, password });
  const { data } = response.data;
  const { token, user } = data;
  persistUserData(user, token);
  return user;
}
export async function registerUser(userData) {
  const nameParts = (userData.firstName || userData.fullName || '').trim().split(' ').filter(Boolean);
  const firstName = userData.firstName || nameParts.slice(0, -1).join(' ') || nameParts[0] || '';
  const lastName = userData.lastName || (nameParts.length > 1 ? nameParts[nameParts.length - 1] : '');
  const payload = {
    firstName,
    lastName,
    email: userData.email,
    password: userData.password,
    phone: userData.phone || '',
    jobTitle: userData.jobTitle || '',
    department: userData.department || '',
    bio: userData.bio || '',
    companyName: userData.companyName || '',
    industry: userData.industry || '',
    city: userData.city || '',
    country: userData.country || '',
  };
  const response = await register(payload);
  const { data } = response.data;
  const { token, user } = data;
  persistUserData(user, token);
  return true;
}