import { randomUUID } from 'expo-crypto';
import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Image, View } from 'react-native';
import { C } from '../../components/theme';
import { ask, Btn, Chips, Dim, Field, H1, Icon, IconBtn, Row, Screen } from '../../components/ui';
import { addTo } from '../../lib/addTo';
import { MUSCLES, poseFor, type LogType, type Muscle, type Track } from '../../lib/exercises';
import { dropPhoto, keepPhoto, photoUri } from '../../lib/files';
import { lastLog } from '../../lib/logic';
import { toast, useStore } from '../../lib/store';
/** Create or edit a custom exercise. With a target, the new exercise is also added to that day or workout. */
export default function EditExercise() {
  const p = useLocalSearchParams<{ id?: string; name?: string; target?: string }>(), { custom, sessions, settings, live, saveCustom, removeCustom } = useStore(), old = custom.find((x) => x.id === p.id);
  const [name, setName] = useState(old?.name ?? p.name ?? ''), [type, setType] = useState<LogType>(old?.type ?? 'weight'), [muscle, setMuscle] = useState<Muscle>(old?.muscle ?? 'Chest'), [track, setTrack] = useState<Track>(old?.track ?? (settings.goal === 'cali' ? 'cali' : 'gym'));
  const [photo, setPhoto] = useState<{ uri: string; fresh: boolean } | null>(old?.photo ? { uri: photoUri(old.photo), fresh: false } : null), [busy, setBusy] = useState(false), locked = !!old && (!!lastLog(sessions, old.id) || !!live?.ex.some((e) => e.id === old.id));
  const pick = async (camera: boolean) => {
    try {
      if (camera && !(await ImagePicker.requestCameraPermissionsAsync()).granted) return toast('Allow camera access in your phone settings to take a photo');
      const o: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.6 }, r = camera ? await ImagePicker.launchCameraAsync(o) : await ImagePicker.launchImageLibraryAsync(o);
      if (!r.canceled) setPhoto({ uri: r.assets[0].uri, fresh: true });
    } catch { toast('Could not open that photo. Try another one.'); }
  };
  const save = async () => {
    const n = name.trim();
    if (!n || busy) return;
    setBusy(true);
    try {
      const id = old?.id ?? randomUUID(), ref = photo ? (photo.fresh ? await keepPhoto(photo.uri, id) : old?.photo) : undefined;
      saveCustom({ id, name: n, type, muscle, track, pose: poseFor(muscle, track), photo: ref, custom: true });
      if (old?.photo && old.photo !== ref) dropPhoto(old.photo);
      if (!old && p.target) { addTo(p.target, id); router.dismiss(2); } else router.back();
      toast(old ? 'Exercise updated' : p.target ? 'Exercise created and added' : 'Exercise added');
    } catch { toast('Could not save the photo. Check your free storage.'); setBusy(false); }
  };
  return <Screen footer={<Btn disabled={!name.trim() || busy} onPress={save}>{old ? 'Save changes' : p.target ? 'Create and add' : 'Save exercise'}</Btn>}>
    <Row><H1 style={{ flex: 1 }}>{old ? 'Edit exercise' : 'Create your own exercise'}</H1><IconBtn n="x" label="Close" onPress={() => router.back()} /></Row>
    <Field label="Name" value={name} onChangeText={setName} maxLength={40} placeholder="For example, Landmine press" />
    <Dim style={{ marginTop: 14, marginBottom: 6 }}>Photo (optional)</Dim>
    <Row style={{ backgroundColor: C.up, borderRadius: 18, padding: 12 }}><View style={{ width: 92, height: 92, borderRadius: 14, backgroundColor: C.line, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>{photo ? <Image source={{ uri: photo.uri }} accessibilityLabel="Your photo" style={{ width: 92, height: 92 }} /> : <Icon n="cam" c={C.y} s={30} />}</View>
      <View style={{ flex: 1, gap: 8 }}><Btn kind="alt" style={{ minHeight: 44, paddingVertical: 8, backgroundColor: C.line }} onPress={() => pick(true)}>Take a photo</Btn><Btn kind="alt" style={{ minHeight: 44, paddingVertical: 8, backgroundColor: C.line }} onPress={() => pick(false)}>Choose a photo</Btn></View>{photo ? <IconBtn plain n="x" label="Remove photo" onPress={() => setPhoto(null)} /> : null}</Row>
    <Dim style={{ marginTop: 6 }}>Without a photo, we show the athlete.</Dim>
    <Dim style={{ marginTop: 14 }}>How you log it</Dim>{locked ? <Dim style={{ color: C.ink }}>{{ weight: 'Weight and reps', body: 'Bodyweight reps', hold: 'Hold time' }[type]}. Fixed because you have already logged this.</Dim> : <Chips items={['weight', 'body', 'hold'] as const} value={type} onChange={setType} labels={{ weight: 'Weight and reps', body: 'Bodyweight reps', hold: 'Hold time' }} />}
    <Dim style={{ marginTop: 14 }}>Main muscle</Dim><Chips items={MUSCLES} value={muscle} onChange={setMuscle} /><Dim style={{ marginTop: 14 }}>Type</Dim><Chips items={['gym', 'cali'] as const} value={track} onChange={setTrack} labels={{ gym: 'Gym', cali: 'Calisthenics' }} />
    {old ? <Btn kind="red" style={{ marginTop: 20 }} onPress={() => ask('Delete this exercise?', 'It leaves your plan. Workouts you already logged keep it.', 'Delete', () => { removeCustom(old.id); router.dismiss(2); })}>Delete exercise</Btn> : null}
  </Screen>;
}
