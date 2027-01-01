import { useMemo, useState } from 'react';
import { FlatList, Pressable, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BUILT_IN, MUSCLES, type Exercise } from '../lib/exercises';
import { setLabel } from '../lib/logic';
import { useRecords, useStore } from '../lib/store';
import { C } from './theme';
import { B, Chips, Dim, ExRow, H1, Icon, IconBtn, Pill, Row, st } from './ui';
/** Exercise list with search and filters. Used by the Exercises tab and when adding to a day or workout. */
export function Picker({ title, onPick, onCreate, onCancel }: { title: string; onPick: (x: Exercise) => void; onCreate: (name: string) => void; onCancel?: () => void }) {
  const custom = useStore((s) => s.custom), { best } = useRecords(), i = useSafeAreaInsets(), [q, setQ] = useState(''), [t, setT] = useState<'All' | 'Gym' | 'Calisthenics'>('All'), [m, setM] = useState<string>('All'), k = q.trim().toLowerCase();
  const data = useMemo(() => [...custom.filter((x) => !x.gone), ...BUILT_IN].filter((x) => (t === 'All' || x.track === (t === 'Gym' ? 'gym' : 'cali')) && (m === 'All' || x.muscle === m) && x.name.toLowerCase().includes(k)), [custom, t, m, k]);
  return <FlatList style={{ flex: 1, backgroundColor: C.bg, paddingTop: i.top }} data={data} keyExtractor={(x) => x.id} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" initialNumToRender={9} contentContainerStyle={{ padding: 18, paddingBottom: i.top + i.bottom + 28, maxWidth: 620, width: '100%', alignSelf: 'center' }}
    ListHeaderComponent={<View><Row><H1 style={{ flex: 1 }}>{title}</H1><Pill on onPress={() => onCreate(q.trim())}>Add own</Pill>{onCancel ? <IconBtn n="x" label="Cancel" onPress={onCancel} /> : null}</Row>
      <TextInput accessibilityLabel="Search exercises" placeholder="Search by name" placeholderTextColor={C.dim} value={q} onChangeText={setQ} autoCorrect={false} returnKeyType="search" clearButtonMode="while-editing" style={[st.input, { marginVertical: 12 }]} />
      <Chips items={['All', 'Gym', 'Calisthenics'] as const} value={t} onChange={setT} /><Chips items={['All', ...MUSCLES]} value={m} onChange={setM} labels={{ All: 'All muscles' }} /><Dim style={{ marginVertical: 8 }}>{data.length} {data.length === 1 ? 'exercise' : 'exercises'}</Dim></View>}
    renderItem={({ item: x }) => <ExRow x={x} sub={`${x.muscle}, ${x.track === 'gym' ? 'gym' : 'calisthenics'}`} right={best[x.id] && setLabel(x, best[x.id])} onPress={() => onPick(x)} />}
    ListFooterComponent={<Pressable accessibilityRole="button" onPress={() => onCreate(q.trim())} style={st.ex}><View style={st.thumb}><Icon n="plus" c={C.y} /></View><View style={{ flex: 1 }}><B>{q.trim() ? `Create "${q.trim()}"` : 'Create your own exercise'}</B><Dim>Add a name, log type and photo</Dim></View></Pressable>} />;
}
