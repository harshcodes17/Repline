import { router } from 'expo-router';
import { useStore } from './store';
export function finishSetup() { useStore.getState().setSettings({ onboarded: true }); router.dismissAll(); router.replace('/'); }
