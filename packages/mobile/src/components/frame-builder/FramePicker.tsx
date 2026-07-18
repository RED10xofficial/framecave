import { useState } from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  ScrollView,
} from 'react-native'
import { ChevronDown } from 'lucide-react-native'
import type { CatalogFrame } from '@shared/types/frame'
import { FramePriceDisplay } from './FramePriceDisplay'
import { colors } from '../../constants/theme'

interface FramePickerProps {
  frames: CatalogFrame[]
  selectedFrame: CatalogFrame
  onSelect: (frame: CatalogFrame) => void
}

export function FramePicker({ frames, selectedFrame, onSelect }: FramePickerProps) {
  const [open, setOpen] = useState(false)

  if (frames.length <= 1) {
    const frame = frames[0] ?? selectedFrame
    return (
      <View style={styles.singleWrap}>
        <View style={styles.chip}>
          <Image source={{ uri: frame.image }} style={styles.thumb} />
          <View style={styles.meta}>
            <Text style={styles.name} numberOfLines={1}>
              {frame.name}
            </Text>
            <FramePriceDisplay frame={frame} size="sm" />
          </View>
        </View>
      </View>
    )
  }

  return (
    <View style={styles.dropdownWrap}>
      <TouchableOpacity style={styles.chip} onPress={() => setOpen(true)} activeOpacity={0.85}>
        <Image source={{ uri: selectedFrame.image }} style={styles.thumb} />
        <View style={styles.meta}>
          <Text style={styles.name} numberOfLines={1}>
            {selectedFrame.name}
          </Text>
          <FramePriceDisplay frame={selectedFrame} size="sm" />
        </View>
        <ChevronDown size={16} color={colors.textMuted} />
      </TouchableOpacity>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
          <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
            <Text style={styles.sheetTitle}>Choose a frame</Text>
            <ScrollView>
              {frames.map((frame) => {
                const selected = frame.id === selectedFrame.id
                return (
                  <TouchableOpacity
                    key={frame.id}
                    style={[styles.option, selected && styles.optionSelected]}
                    onPress={() => {
                      onSelect(frame)
                      setOpen(false)
                    }}
                  >
                    <Image source={{ uri: frame.image }} style={styles.optionThumb} />
                    <View style={styles.optionMeta}>
                      <Text style={styles.optionName}>{frame.name}</Text>
                      <FramePriceDisplay frame={frame} size="sm" />
                    </View>
                  </TouchableOpacity>
                )
              })}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  )
}

const styles = StyleSheet.create({
  singleWrap: { alignItems: 'flex-end', marginBottom: 8 },
  dropdownWrap: { alignItems: 'flex-end', marginBottom: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    backgroundColor: '#fff',
    paddingHorizontal: 10,
    paddingVertical: 8,
    maxWidth: '100%',
  },
  thumb: { width: 36, height: 36, borderRadius: 8, backgroundColor: '#F3F4F6' },
  meta: { flexShrink: 1, minWidth: 0 },
  name: { fontSize: 14, fontWeight: '600', color: colors.text },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 16,
    maxHeight: '60%',
  },
  sheetTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 12,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 12,
  },
  optionSelected: { backgroundColor: '#EEF2FF' },
  optionThumb: { width: 44, height: 44, borderRadius: 10, backgroundColor: '#F3F4F6' },
  optionMeta: { flex: 1 },
  optionName: { fontSize: 14, fontWeight: '600', color: colors.text, marginBottom: 2 },
})
