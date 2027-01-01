import { Chips, ask, Btn, Card, Dim, Field, H1, H2, Screen } from '../../components/ui';
import { dropPhoto, shareCsv } from '../../lib/files';
import { toCsv } from '../../lib/logic';
import { toast, useFind, useStore } from '../../lib/store';
export default function Profile() {
  const { settings, setSettings, sessions, custom, wipe } = useStore(), find = useFind();
  const share = async () => { if (!sessions.length) return toast('Log a workout first'); try { await shareCsv(toCsv(sessions, find)); } catch { toast('Could not create the file. Try again.'); } };
  return <Screen tab><H1>Profile</H1><Field label="Name" value={settings.name} maxLength={20} onChangeText={(name) => setSettings({ name })} /><Dim style={{ marginTop: 16 }}>Rest timer after each set</Dim><Chips items={['30', '60', '90', '120', '180']} value={String(settings.rest)} onChange={(v) => setSettings({ rest: +v })} labels={{ 30: '30 s', 60: '1 min', 90: '90 s', 120: '2 min', 180: '3 min' }} />
    <Dim style={{ marginTop: 14 }}>I train</Dim><Chips items={['both', 'gym', 'cali'] as const} value={settings.goal} onChange={(goal) => setSettings({ goal })} labels={{ both: 'Both', gym: 'Gym', cali: 'Calisthenics' }} />
    <Card><H2>Your data</H2><Dim style={{ marginTop: 6, marginBottom: 12 }}>Everything is stored on this phone only. Uninstalling the app deletes it, so export a copy now and then.</Dim><Btn kind="alt" onPress={share}>Export my log</Btn><Btn kind="red" style={{ marginTop: 10 }} onPress={() => ask('Delete everything?', 'Your plan, workouts, exercises and photos will be removed from this phone. This cannot be undone.', 'Delete all', () => { custom.forEach((x) => dropPhoto(x.photo)); wipe(); })}>Delete all my data</Btn></Card></Screen>;
}
