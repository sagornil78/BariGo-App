import React from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Modal, Image, Linking } from 'react-native';

const WA_ICON = 'data:image/svg+xml;utf8,<svg xmlns="http://w3.org" viewBox="0 0 448 512"><path fill="%2325D366" d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z"/></svg>';

export default function PayModal({ visible, onClose, payNumber, payMethod, setPayMethod, trxId, setTrxId, onSubmit }) {
  const openWhatsApp = () => {
    Linking.openURL('https://wa.me');
  };

  return (
    <Modal visible={visible} transparent={true} animationType="slide">
      <View style={m.bg}>
        <View style={m.card}>
          <Text style={m.title}>Pro Membership (99 Taka / Month)</Text>
          <Text style={m.desc}>ফ্রি প্ল্যানে সর্বোচ্চ 3টি ফ্ল্যাটের হিসাব রাখা ও দেখা যায়। আনলিমিটেড ফ্ল্যাট যোগ ও লক থাকা তথ্য আনলক করতে নিচের নম্বরে 99 টাকা Send Money করুন:</Text>
          <Text style={m.num}>{payNumber}</Text>
          <View style={m.row}>
            <TouchableOpacity onPress={() => setPayMethod('bKash')} style={[m.mBtn, payMethod === 'bKash' && m.mActive]}>
              <Text style={{ color: payMethod === 'bKash' ? '#FFF' : '#333', fontWeight: 'bold' }}>bKash</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setPayMethod('Nagad')} style={[m.mBtn, payMethod === 'Nagad' && m.mActive]}>
              <Text style={{ color: payMethod === 'Nagad' ? '#FFF' : '#333', fontWeight: 'bold' }}>Nagad</Text>
            </TouchableOpacity>
          </View>
          <TextInput style={m.input} placeholder="Transaction ID (TrxID) লিখুন" value={trxId} onChangeText={setTrxId} />
          <TouchableOpacity style={m.btn} onPress={onSubmit}>
            <Text style={m.btnTxt}>পেমেন্ট কনফার্ম করুন</Text>
          </TouchableOpacity>

          <View style={m.supportBox}>
            <Text style={m.supportTxt}>যেকোনো প্রয়োজনে হোয়াটসঅ্যাপে যোগাযোগ করুন</Text>
            <TouchableOpacity onPress={openWhatsApp} style={m.waBtn}>
              <View style={m.waIconWrap}>
                <Image source={{ uri: WA_ICON }} style={m.waLogo} />
              </View>
              <Text style={m.waUser}>@sagornil</Text>
            </TouchableOpacity>
            <Text style={m.supportNum}>01611444900</Text>
          </View>

          <TouchableOpacity onPress={onClose} style={{ marginTop: 12 }}>
            <Text style={{ textAlign: 'center', color: '#777' }}>বন্ধ করুন</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const m = StyleSheet.create({
  bg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  card: { backgroundColor: '#FFF', padding: 20, borderRadius: 12 },
  title: { fontSize: 17, fontWeight: 'bold', color: '#1565C0', marginBottom: 8, textAlign: 'center' },
  desc: { fontSize: 13, color: '#444', textAlign: 'center', marginBottom: 10 },
  num: { fontSize: 15, fontWeight: 'bold', backgroundColor: '#E3F2FD', padding: 10, borderRadius: 6, textAlign: 'center', marginBottom: 12, color: '#0D47A1' },
  row: { flexDirection: 'row', justifyContent: 'center', marginBottom: 12 },
  mBtn: { paddingVertical: 8, paddingHorizontal: 20, borderRadius: 6, borderWidth: 1, borderColor: '#CCC', marginHorizontal: 5 },
  mActive: { backgroundColor: '#1565C0', borderColor: '#1565C0' },
  input: { borderWidth: 1, borderColor: '#DDD', borderRadius: 6, padding: 9, marginBottom: 9, backgroundColor: '#FAFAFA' },
  btn: { backgroundColor: '#1565C0', padding: 12, borderRadius: 8, alignItems: 'center' },
  btnTxt: { color: '#FFF', fontWeight: 'bold', fontSize: 14 },
  supportBox: { marginTop: 14, backgroundColor: '#F1F8E9', padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#C5E1A5', alignItems: 'center' },
  supportTxt: { fontSize: 13, color: '#2E7D32', fontWeight: 'bold', textAlign: 'center', marginBottom: 6 },
  waBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#25D366', paddingVertical: 7, paddingHorizontal: 16, borderRadius: 20, marginBottom: 6 },
  waIconWrap: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#FFF', justifyContent: 'center', alignItems: 'center', marginRight: 7 },
  waLogo: { width: 16, height: 16 },
  waUser: { color: '#FFF', fontWeight: 'bold', fontSize: 14 },
  supportNum: { fontSize: 16, fontWeight: 'bold', color: '#1B5E20' },
});
