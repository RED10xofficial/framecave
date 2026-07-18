import { useEffect, useRef, useState } from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Modal,
  Pressable,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native'
import type { CreateDeliveryAddressInput, DeliveryAddress } from '@shared/types/delivery-address'
import { AddressListSkeleton } from '../skeletons/AddressCardSkeleton'
import { BUILDER_COPY } from '@shared/constants/builderCopy'
import { Eye, Pencil, Plus, ChevronLeft, ChevronRight } from 'lucide-react-native'
import { createDeliveryAddress, getDeliveryAddresses, updateDeliveryAddress } from '../../services/api'
import { colors } from '../../constants/theme'

interface StepAddressProps {
  userId: string
  userPhone: string
  userName: string
  selectedAddressId: string | null
  onSelectAddress: (id: string) => void
  onBack: () => void
  onProceed: () => void
}

const CARD_WIDTH = 240
const CARD_HEIGHT = 200
const CARD_GAP = 12

type ModalMode = 'view' | 'edit'

const emptyForm = {
  label: '',
  recipient_name: '',
  phone: '',
  address_line1: '',
  address_line2: '',
  city: '',
  state: '',
  pincode: '',
  country: 'India',
}

function addressToForm(addr: DeliveryAddress) {
  return {
    label: addr.label ?? '',
    recipient_name: addr.recipient_name,
    phone: addr.phone,
    address_line1: addr.address_line1,
    address_line2: addr.address_line2 ?? '',
    city: addr.city,
    state: addr.state,
    pincode: addr.pincode,
    country: addr.country || 'India',
  }
}

function AddressLines({ addr }: { addr: DeliveryAddress }) {
  return (
    <View style={styles.addressLines}>
      <Text style={styles.cardAddress} numberOfLines={2}>
        {addr.address_line1}
      </Text>
      {addr.city ? (
        <Text style={styles.cardAddress} numberOfLines={1}>
          {addr.city}, {addr.state} {addr.pincode}
        </Text>
      ) : null}
    </View>
  )
}

export function StepAddress({
  userId,
  userPhone,
  userName,
  selectedAddressId,
  onSelectAddress,
  onBack,
  onProceed,
}: StepAddressProps) {
  const [addresses, setAddresses] = useState<DeliveryAddress[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [modal, setModal] = useState<{ mode: ModalMode; address: DeliveryAddress } | null>(null)
  const [editForm, setEditForm] = useState(emptyForm)
  const [modalEditing, setModalEditing] = useState(false)
  const carouselRef = useRef<ScrollView>(null)
  const [carouselScrollX, setCarouselScrollX] = useState(0)
  const [carouselWidth, setCarouselWidth] = useState(0)
  const [carouselContentWidth, setCarouselContentWidth] = useState(0)

  const carouselStep = CARD_WIDTH + CARD_GAP
  const canScrollCarouselLeft = carouselScrollX > 4
  const canScrollCarouselRight =
    carouselContentWidth > 0 && carouselScrollX + carouselWidth < carouselContentWidth - 4

  const scrollCarousel = (direction: 'left' | 'right') => {
    const nextX =
      direction === 'left'
        ? Math.max(0, carouselScrollX - carouselStep)
        : carouselScrollX + carouselStep
    carouselRef.current?.scrollTo({ x: nextX, animated: true })
  }

  const handleCarouselScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    setCarouselScrollX(event.nativeEvent.contentOffset.x)
  }

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    void getDeliveryAddresses(userId)
      .then((list) => {
        if (cancelled) return
        setAddresses(list)
        if (list.length === 0) {
          setShowForm(true)
          setForm({ ...emptyForm, recipient_name: userName, phone: userPhone })
        } else {
          setShowForm(false)
          const defaultAddr = list.find((a) => a.is_default) ?? list[0]
          onSelectAddress(defaultAddr.id)
        }
      })
      .catch(() => {
        if (!cancelled) setError(BUILDER_COPY.errors.addressesLoadFailed)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [userId, userName, userPhone, onSelectAddress])

  const handleSaveAddress = async () => {
    if (!form.recipient_name || !form.phone || !form.address_line1 || !form.city || !form.state || !form.pincode) {
      setError('Please fill in all required address fields')
      return
    }
    setSaving(true)
    setError(null)
    try {
      const payload: CreateDeliveryAddressInput = {
        user_id: userId,
        label: form.label || undefined,
        recipient_name: form.recipient_name,
        phone: form.phone,
        address_line1: form.address_line1,
        address_line2: form.address_line2 || undefined,
        city: form.city,
        state: form.state,
        pincode: form.pincode,
        country: form.country || 'India',
        is_default: addresses.length === 0,
      }
      const created = await createDeliveryAddress(payload)
      setAddresses((prev) => [created, ...prev])
      onSelectAddress(created.id)
      setShowForm(false)
      setForm(emptyForm)
    } catch {
      setError(BUILDER_COPY.errors.addressSaveFailed)
    } finally {
      setSaving(false)
    }
  }

  const handleUpdateAddress = async () => {
    if (!modal?.address) return
    if (
      !editForm.recipient_name ||
      !editForm.phone ||
      !editForm.address_line1 ||
      !editForm.city ||
      !editForm.state ||
      !editForm.pincode
    ) {
      setError('Please fill in all required address fields')
      return
    }
    setSaving(true)
    setError(null)
    try {
      const updated = await updateDeliveryAddress(userId, modal.address.id, {
        label: editForm.label || undefined,
        recipient_name: editForm.recipient_name,
        phone: editForm.phone,
        address_line1: editForm.address_line1,
        address_line2: editForm.address_line2 || undefined,
        city: editForm.city,
        state: editForm.state,
        pincode: editForm.pincode,
        country: editForm.country || 'India',
      })
      setAddresses((prev) => prev.map((a) => (a.id === updated.id ? updated : a)))
      setModal({ mode: modal.mode, address: updated })
      setModalEditing(false)
    } catch {
      setError(BUILDER_COPY.errors.addressUpdateFailed)
    } finally {
      setSaving(false)
    }
  }

  const openModal = (mode: ModalMode, address: DeliveryAddress) => {
    setModal({ mode, address })
    setModalEditing(mode === 'edit')
    setEditForm(addressToForm(address))
  }

  const closeModal = () => {
    setModal(null)
    setModalEditing(false)
  }

  const canProceed = Boolean(selectedAddressId) && !showForm && !saving && !modal
  const showCarousel = !loading && addresses.length > 0

  const openAddForm = () => {
    setShowForm(true)
    setForm({ ...emptyForm, recipient_name: userName, phone: userPhone })
  }

  const handleSelectAddress = (id: string) => {
    setShowForm(false)
    onSelectAddress(id)
  }

  return (
    <View style={styles.container}>
      {error ? <Text style={styles.error}>{error}</Text> : null}

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {loading ? (
          <AddressListSkeleton />
        ) : (
          <>
            {showCarousel ? (
              <View style={styles.carouselWrap}>
                <View style={styles.carouselNav}>
                  <TouchableOpacity
                    style={[styles.navBtn, !canScrollCarouselLeft && styles.navBtnDisabled]}
                    onPress={() => scrollCarousel('left')}
                    disabled={!canScrollCarouselLeft}
                    activeOpacity={0.85}
                    accessibilityLabel="Previous address"
                  >
                    <ChevronLeft size={18} color={colors.text} strokeWidth={2} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.navBtn, !canScrollCarouselRight && styles.navBtnDisabled]}
                    onPress={() => scrollCarousel('right')}
                    disabled={!canScrollCarouselRight}
                    activeOpacity={0.85}
                    accessibilityLabel="Next address"
                  >
                    <ChevronRight size={18} color={colors.text} strokeWidth={2} />
                  </TouchableOpacity>
                </View>

                <ScrollView
                  ref={carouselRef}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.carouselContent}
                  snapToInterval={carouselStep}
                  decelerationRate="fast"
                  onScroll={handleCarouselScroll}
                  scrollEventThrottle={16}
                  onLayout={(e) => setCarouselWidth(e.nativeEvent.layout.width)}
                  onContentSizeChange={(w) => setCarouselContentWidth(w)}
                >
                {addresses.map((addr) => {
                  const selected = selectedAddressId === addr.id
                  const label = addr.label || BUILDER_COPY.address.defaultLabel
                  return (
                    <View key={addr.id} style={[styles.card, selected && styles.cardSelected]}>
                      <TouchableOpacity
                        style={styles.cardBody}
                        onPress={() => handleSelectAddress(addr.id)}
                        activeOpacity={0.85}
                      >
                        <View style={styles.cardTopRow}>
                          <View style={styles.labelPill}>
                            <Text style={styles.labelPillText}>{label.toUpperCase()}</Text>
                          </View>
                          <View style={[styles.radio, selected && styles.radioSelected]}>
                            {selected ? <Text style={styles.checkMark}>✓</Text> : null}
                          </View>
                        </View>
                        <View style={styles.contactBlock}>
                          <Text style={styles.cardName} numberOfLines={1}>
                            {addr.recipient_name}
                          </Text>
                          <Text style={styles.cardPhone}>{addr.phone}</Text>
                        </View>
                        <View style={styles.addressBlock}>
                          <AddressLines addr={addr} />
                        </View>
                      </TouchableOpacity>
                      <View style={styles.cardActions}>
                        <TouchableOpacity
                          style={styles.cardActionBtn}
                          onPress={() => openModal('view', addr)}
                          accessibilityLabel={BUILDER_COPY.address.view}
                        >
                          <Eye size={16} color="#4B5563" strokeWidth={1.75} />
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.cardActionBtn}
                          onPress={() => openModal('edit', addr)}
                          accessibilityLabel={BUILDER_COPY.address.edit}
                        >
                          <Pencil size={15} color="#4B5563" strokeWidth={1.75} />
                        </TouchableOpacity>
                      </View>
                    </View>
                  )
                })}

                <TouchableOpacity
                  style={styles.addCard}
                  onPress={openAddForm}
                  activeOpacity={0.85}
                  accessibilityLabel={BUILDER_COPY.address.addNew}
                >
                  <View style={styles.addIcon}>
                    <Plus size={22} color="#6B7280" strokeWidth={1.75} />
                  </View>
                </TouchableOpacity>
                </ScrollView>
              </View>
            ) : null}

            {showForm ? (
              <View style={styles.form}>
                <Text style={styles.formTitle}>{BUILDER_COPY.address.addNew}</Text>
                {(
                  [
                    ['label', BUILDER_COPY.address.label, false],
                    ['recipient_name', BUILDER_COPY.address.recipientName, true],
                    ['phone', BUILDER_COPY.address.phone, true],
                    ['address_line1', BUILDER_COPY.address.line1, true],
                    ['address_line2', BUILDER_COPY.address.line2, false],
                    ['city', BUILDER_COPY.address.city, true],
                    ['state', BUILDER_COPY.address.state, true],
                    ['pincode', BUILDER_COPY.address.pincode, true],
                    ['country', BUILDER_COPY.address.country, false],
                  ] as const
                ).map(([key, placeholder]) => (
                  <TextInput
                    key={key}
                    style={styles.input}
                    placeholder={placeholder}
                    placeholderTextColor={colors.textLight}
                    value={form[key]}
                    onChangeText={(v) =>
                      setForm((prev) => ({
                        ...prev,
                        [key]: key === 'pincode' ? v.replace(/\D/g, '').slice(0, 6) : v,
                      }))
                    }
                    keyboardType={key === 'phone' || key === 'pincode' ? 'phone-pad' : 'default'}
                  />
                ))}
                <View style={styles.formActions}>
                  {addresses.length > 0 && (
                    <TouchableOpacity style={styles.backBtn} onPress={() => setShowForm(false)}>
                      <Text style={styles.backBtnText}>{BUILDER_COPY.buttons.back}</Text>
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity
                    style={[styles.saveBtn, saving && styles.btnDisabled]}
                    onPress={() => void handleSaveAddress()}
                    disabled={saving}
                  >
                    {saving ? (
                      <ActivityIndicator color="#fff" size="small" />
                    ) : (
                      <Text style={styles.saveBtnText}>{BUILDER_COPY.address.useSelected}</Text>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            ) : null}
          </>
        )}
      </ScrollView>

      <View style={styles.actions}>
        <TouchableOpacity style={styles.backBtn} onPress={onBack}>
          <Text style={styles.backBtnText}>{BUILDER_COPY.buttons.back}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.proceedBtn, !canProceed && styles.btnDisabled]}
          onPress={onProceed}
          disabled={!canProceed}
        >
          <Text style={styles.proceedBtnText}>{BUILDER_COPY.buttons.proceedToPayment}</Text>
        </TouchableOpacity>
      </View>

      <Modal visible={modal !== null} transparent animationType="fade" onRequestClose={closeModal}>
        <Pressable style={styles.modalBackdrop} onPress={closeModal}>
          <Pressable style={styles.modalPanel} onPress={(e) => e.stopPropagation()}>
            {modal ? (
              <>
                <Text style={styles.modalLabel}>
                  {(modal.address.label || BUILDER_COPY.address.defaultLabel).toUpperCase()}
                </Text>
                <Text style={styles.modalTitle}>
                  {modalEditing ? BUILDER_COPY.address.editTitle : BUILDER_COPY.address.viewTitle}
                </Text>

                {modalEditing ? (
                  <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
                    {(
                      [
                        ['label', BUILDER_COPY.address.label],
                        ['recipient_name', BUILDER_COPY.address.recipientName],
                        ['phone', BUILDER_COPY.address.phone],
                        ['address_line1', BUILDER_COPY.address.line1],
                        ['address_line2', BUILDER_COPY.address.line2],
                        ['city', BUILDER_COPY.address.city],
                        ['state', BUILDER_COPY.address.state],
                        ['pincode', BUILDER_COPY.address.pincode],
                        ['country', BUILDER_COPY.address.country],
                      ] as const
                    ).map(([key, placeholder]) => (
                      <TextInput
                        key={key}
                        style={styles.input}
                        placeholder={placeholder}
                        placeholderTextColor={colors.textLight}
                        value={editForm[key]}
                        onChangeText={(v) =>
                          setEditForm((prev) => ({
                            ...prev,
                            [key]: key === 'pincode' ? v.replace(/\D/g, '').slice(0, 6) : v,
                          }))
                        }
                        keyboardType={key === 'phone' || key === 'pincode' ? 'phone-pad' : 'default'}
                      />
                    ))}
                  </ScrollView>
                ) : (
                  <View style={styles.modalViewBody}>
                    <Text style={styles.modalName}>{modal.address.recipient_name}</Text>
                    <Text style={styles.modalPhone}>{modal.address.phone}</Text>
                    <Text style={styles.modalAddress}>{modal.address.address_line1}</Text>
                    {modal.address.address_line2 ? (
                      <Text style={styles.modalAddress}>{modal.address.address_line2}</Text>
                    ) : null}
                    <Text style={styles.modalAddress}>
                      {modal.address.city}, {modal.address.state} {modal.address.pincode}
                    </Text>
                    {modal.address.country ? (
                      <Text style={styles.modalAddressMuted}>{modal.address.country}</Text>
                    ) : null}
                  </View>
                )}

                <View style={styles.modalActions}>
                  <TouchableOpacity
                    style={styles.backBtn}
                    onPress={() => {
                      if (modalEditing && modal.mode === 'view') {
                        setModalEditing(false)
                        setEditForm(addressToForm(modal.address))
                      } else {
                        closeModal()
                      }
                    }}
                  >
                    <Text style={styles.backBtnText}>{BUILDER_COPY.buttons.back}</Text>
                  </TouchableOpacity>
                  {modalEditing ? (
                    <TouchableOpacity
                      style={[styles.saveBtn, saving && styles.btnDisabled]}
                      onPress={() => void handleUpdateAddress()}
                      disabled={saving}
                    >
                      {saving ? (
                        <ActivityIndicator color="#fff" size="small" />
                      ) : (
                        <Text style={styles.saveBtnText}>{BUILDER_COPY.address.saveChanges}</Text>
                      )}
                    </TouchableOpacity>
                  ) : (
                    <TouchableOpacity
                      style={styles.editIconBtn}
                      onPress={() => {
                        setModalEditing(true)
                        setEditForm(addressToForm(modal.address))
                      }}
                      accessibilityLabel={BUILDER_COPY.address.edit}
                    >
                      <Pencil size={18} color="#fff" strokeWidth={1.75} />
                    </TouchableOpacity>
                  )}
                </View>
              </>
            ) : null}
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 16, gap: 12 },
  error: { color: colors.error, fontSize: 13 },
  scroll: { flex: 1 },
  scrollContent: { gap: 16, paddingBottom: 8 },
  carouselWrap: { gap: 12 },
  carouselNav: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8 },
  navBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navBtnDisabled: { opacity: 0.35 },
  carouselContent: { gap: CARD_GAP, paddingRight: 4 },
  loader: { marginTop: 24 },
  card: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    backgroundColor: '#fff',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  cardSelected: {},
  cardBody: { flex: 1, padding: 16, paddingBottom: 8 },
  contactBlock: { marginTop: 10 },
  addressBlock: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    flex: 1,
  },
  cardActions: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 4,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  cardActionBtn: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  checkMark: { color: '#fff', fontSize: 11, fontWeight: '700', marginTop: -1 },
  labelPill: {
    backgroundColor: '#F3F4F6',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  labelPillText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
    color: '#4B5563',
  },
  cardName: { fontSize: 15, fontWeight: '700', color: colors.text, lineHeight: 20 },
  cardPhone: { fontSize: 13, color: colors.textMuted, marginTop: 4, lineHeight: 18 },
  addressLines: { gap: 2 },
  cardAddress: { fontSize: 13, color: colors.textMuted, lineHeight: 18 },
  addCard: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderStyle: 'dashed',
    borderRadius: 16,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: 16,
  },
  addIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  form: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 14,
    gap: 8,
    backgroundColor: colors.card,
  },
  formTitle: { fontSize: 14, fontWeight: '600', color: colors.text, marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: colors.text,
    backgroundColor: colors.background,
  },
  formActions: { flexDirection: 'row', gap: 8, marginTop: 4 },
  actions: { flexDirection: 'row', gap: 12, flexShrink: 0, paddingBottom: 8 },
  backBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
  },
  backBtnText: { fontSize: 16, fontWeight: '600', color: colors.text },
  proceedBtn: {
    flex: 2,
    backgroundColor: colors.primary,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
  },
  proceedBtnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  saveBtn: {
    flex: 1,
    backgroundColor: colors.primary,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  saveBtnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  editIconBtn: {
    width: 44,
    height: 44,
    backgroundColor: colors.primary,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnDisabled: { opacity: 0.5 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
    padding: 16,
  },
  modalPanel: {
    maxHeight: '85%',
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    gap: 12,
  },
  modalScroll: { maxHeight: 360 },
  modalLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
    color: '#6B7280',
  },
  modalTitle: { fontSize: 18, fontWeight: '700', color: colors.text },
  modalViewBody: { gap: 6, paddingVertical: 4 },
  modalName: { fontSize: 16, fontWeight: '700', color: colors.text },
  modalPhone: { fontSize: 14, color: colors.textMuted },
  modalAddress: { fontSize: 14, color: colors.textMuted, lineHeight: 20 },
  modalAddressMuted: { fontSize: 14, color: '#9CA3AF', lineHeight: 20 },
  modalActions: { flexDirection: 'row', gap: 8, marginTop: 4 },
})
