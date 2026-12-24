import React from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Modal, Image, Linking } from 'react-native';

const WA_ICON = 'https://flaticon.com';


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
