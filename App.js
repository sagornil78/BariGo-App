import React, { useState, useEffect } from 'react';
import { SafeAreaView, View, Text, TextInput, TouchableOpacity, Alert, ScrollView, Share, Platform } from 'react-native';
import { createClient } from '@supabase/supabase-js';
import PayModal from './PayModal';
import { s } from './styles';

const APP_NAME = 'BariGo';
const OWNER_NAME = 'SaGor';
const PAYMENT_NUMBER = '017XXXXXXXX (bKash/Nagad)';
const SUPABASE_URL = 'https://' + ['wmyrqlnoevdjigoevmey', 'supabase', 'co'].join('.');
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndteXJxbG5vZXZkamlnb2V2bWV5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc5OTk5NzAsImV4cCI6MjExMzU3NTk3MH0.lfAJVEfXII2RcPG_js0__8HxbvJoViuKixY0Mk1M6Kc';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const showMsg = (title, msg) => {
  if (Platform.OS === 'web') window.alert(title + ': ' + msg);
  else Alert.alert(title, msg);
};

export default function App() {
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);
  const [flats, setFlats] = useState([]);
  const [isPro, setIsPro] = useState(false);
  const [payStatus, setPayStatus] = useState('free');
  const [flatNo, setFlatNo] = useState('');
  const [tenant, setTenant] = useState('');
  const [phone, setPhone] = useState('');
  const [rent, setRent] = useState('');
  const [utility, setUtility] = useState('');
  const [paid, setPaid] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [showPayModal, setShowPayModal] = useState(false);
  const [payMethod, setPayMethod] = useState('bKash');
  const [trxId, setTrxId] = useState('');

  useEffect(() => { if (user) fetchData(); }, [user]);

  const fetchData = async () => {
    const { data: f } = await supabase.from('flats').select('*').order('created_at', { ascending: false });
    if (f) setFlats(f);
    const { data: p } = await supabase.from('profiles').select('*').eq('id', user.id).single();
    if (p) { setIsPro(p.is_pro); setPayStatus(p.status); }
    else { await supabase.from('profiles').insert([{ id: user.id, email: user.email, is_pro: false, status: 'free' }]); }
  };

  const handleAuth = async () => {
    if (!email.trim() || !password.trim()) return showMsg('তথ্য দিন', 'ইমেইল এবং পাসওয়ার্ড দিন');
    setLoading(true);
    try {
      const { data, error } = isRegister
        ? await supabase.auth.signUp({ email: email.trim(), password: password.trim() })
        : await supabase.auth.signInWithPassword({ email: email.trim(), password: password.trim() });
      setLoading(false);
      if (error) return showMsg('সমস্যা', error.message);
      if (data?.user) { setUser(data.user); }
      else { showMsg('সফল', 'অ্যাকাউন্ট তৈরি হয়েছে! এবার লগইন করুন।'); setIsRegister(false); }
    } catch (err) { setLoading(false); showMsg('নেটওয়ার্ক সমস্যা', err.message); }
  };

  const handleOpenAddForm = () => {
    if (!isPro && flats.length >= 3) return setShowPayModal(true);
    setShowForm(!showForm);
  };

  const addFlat = async () => {
    if (!flatNo || !tenant || !rent) return showMsg('তথ্য অসম্পূর্ণ', 'ফ্ল্যাট নং, ভাড়াটিয়ার নাম এবং ভাড়া দিন');
    const newItem = { user_id: user.id, flat_no: flatNo, tenant, phone: phone || 'N/A', rent: Number(rent) || 0, utility: Number(utility) || 0, paid: Number(paid) || 0 };
    const { data, error } = await supabase.from('flats').insert([newItem]).select();
    if (error) return showMsg('সেভ হয়নি', error.message);
    if (data) setFlats([data[0], ...flats]);
    setFlatNo(''); setTenant(''); setPhone(''); setRent(''); setUtility(''); setPaid(''); setShowForm(false);
  };

  const submitPayment = async () => {
    if (!trxId.trim()) return showMsg('TrxID দিন', 'টাকা পাঠানোর পর TrxID লিখুন');
    const { error } = await supabase.from('profiles').update({ trx_id: trxId, payment_method: payMethod, status: 'pending' }).eq('id', user.id);
    if (error) return showMsg('সমস্যা', error.message);
    setPayStatus('pending'); setShowPayModal(false);
    showMsg('ধন্যবাদ!', 'পেমেন্ট তথ্য জমা হয়েছে। যাচাই করে শীঘ্রই Pro চালু করা হবে।');
  };

  const shareReceipt = async (item) => {
    const total = Number(item.rent) + Number(item.utility);
    const due = total - Number(item.paid);
    const msg = `🏠 ${APP_NAME}\nফ্ল্যাট: ${item.flat_no}\nভাড়াটিয়া: ${item.tenant}\nমোট: ৳${total}\nজমা: ৳${item.paid}\nবকেয়া: ৳${due > 0 ? due : 0}\n\nDeveloped by\n${OWNER_NAME}`;
    try { await Share.share({ message: msg }); } catch (e) {}
  };

  const totalRent = flats.reduce((sum, i) => sum + Number(i.rent) + Number(i.utility), 0);
  const totalCollected = flats.reduce((sum, i) => sum + Number(i.paid), 0);
  const totalDue = totalRent - totalCollected;

  if (!user) {
    return (
      <SafeAreaView style={s.authBox}>
        <Text style={s.logo}>🏠 {APP_NAME}</Text>
        <Text style={s.sub}>সব বাড়ির মালিকদের সহজ হিসাব খাতা</Text>
        <View style={s.card}>
          <Text style={s.title}>{isRegister ? 'নতুন অ্যাকাউন্ট খুলুন' : 'লগইন করুন'}</Text>
          <TextInput style={s.input} placeholder="ইমেইল দিন" value={email} onChangeText={setEmail} autoCapitalize="none" />
          <TextInput style={s.input} placeholder="পাসওয়ার্ড দিন (কমপক্ষে ৬ অক্ষর)" value={password} onChangeText={setPassword} secureTextEntry />
          <TouchableOpacity style={s.btn} onPress={handleAuth} disabled={loading}>
            <Text style={s.btnTxt}>{loading ? 'অপেক্ষা করুন...' : isRegister ? 'সাইন আপ করুন' : 'প্রবেশ করুন'}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setIsRegister(!isRegister)}>
            <Text style={s.link}>{isRegister ? 'আগে থেকেই অ্যাকাউন্ট আছে? লগইন করুন' : 'নতুন ব্যবহারকারী? ফ্রি অ্যাকাউন্ট খুলুন'}</Text>
          </TouchableOpacity>
        </View>
        <View style={s.creditBox}><Text style={s.creditSub}>Developed by</Text><Text style={s.creditName}>{OWNER_NAME}</Text></View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.container}>
      <View style={s.header}>
        <View><Text style={s.hTitle}>🏠 {APP_NAME} {isPro ? 'PRO' : ''}</Text><Text style={s.hSub}>{isPro ? 'আনলিমিটেড প্ল্যান সক্রিয়' : `ফ্রি প্ল্যান (${flats.length}/3টি ফ্ল্যাট)`}</Text></View>
        <TouchableOpacity onPress={() => setUser(null)} style={s.outBtn}><Text style={s.outTxt}>লগআউট</Text></TouchableOpacity>
      </View>
      <ScrollView contentContainerStyle={s.pad}>
        {!isPro && (
          <TouchableOpacity style={s.proBanner} onPress={() => setShowPayModal(true)}>
            <Text style={s.proBannerTxt}>{payStatus === 'pending' ? 'আপনার 99 টাকা পেমেন্ট যাচাই চলছে...' : 'আনলিমিটেড ফ্ল্যাট যোগ করতে Pro নিন (মাত্র 99 টাকা/মাস)'}</Text>
          </TouchableOpacity>
        )}
        <View style={s.row}>
          <View style={[s.stat, { backgroundColor: '#E3F2FD' }]}><Text style={s.sLbl}>মোট বিল</Text><Text style={s.sVal}>৳{totalRent}</Text></View>
          <View style={[s.stat, { backgroundColor: '#E8F5E9' }]}><Text style={s.sLbl}>আদায়</Text><Text style={[s.sVal, { color: '#2E7D32' }]}>৳{totalCollected}</Text></View>
          <View style={[s.stat, { backgroundColor: '#FFEBEE' }]}><Text style={s.sLbl}>বকেয়া</Text><Text style={[s.sVal, { color: '#C62828' }]}>৳{totalDue > 0 ? totalDue : 0}</Text></View>
        </View>
        <TouchableOpacity style={s.addBtn} onPress={handleOpenAddForm}><Text style={s.btnTxt}>{showForm ? 'ফর্ম বন্ধ করুন' : '+ নতুন ফ্ল্যাট / ভাড়াটিয়া যোগ করুন'}</Text></TouchableOpacity>
        {showForm && (
          <View style={s.card}>
            <Text style={s.title}>নতুন ফ্ল্যাটের তথ্য দিন</Text>
            <TextInput style={s.input} placeholder="ফ্ল্যাট নং (যেমন: 3-A)" value={flatNo} onChangeText={setFlatNo} />
            <TextInput style={s.input} placeholder="ভাড়াটিয়ার নাম" value={tenant} onChangeText={setTenant} />
            <TextInput style={s.input} placeholder="মোবাইল নম্বর" keyboardType="phone-pad" value={phone} onChangeText={setPhone} />
            <TextInput style={s.input} placeholder="মাসিক ভাড়া (টাকা)" keyboardType="numeric" value={rent} onChangeText={setRent} />
            <TextInput style={s.input} placeholder="গ্যাস/বিদ্যুৎ বিল (টাকা)" keyboardType="numeric" value={utility} onChangeText={setUtility} />
            <TextInput style={s.input} placeholder="কত টাকা জমা দিয়েছে?" keyboardType="numeric" value={paid} onChangeText={setPaid} />
            <TouchableOpacity style={s.btn} onPress={addFlat}><Text style={s.btnTxt}>সেভ করুন</Text></TouchableOpacity>
          </View>
        )}
        <Text style={s.secTitle}>ফ্ল্যাট তালিকা ({flats.length}টি)</Text>
        {flats.map((item) => {
          const total = Number(item.rent) + Number(item.utility);
          const due = total - Number(item.paid);
          return (
            <View key={item.id} style={s.fCard}>
              <View style={s.fTop}><Text style={s.fTitle}>{item.flat_no} - {item.tenant}</Text><Text style={[s.badge, { backgroundColor: due <= 0 ? '#C8E6C9' : '#FFCDD2', color: due <= 0 ? '#1B5E20' : '#B71C1C' }]}>{due <= 0 ? 'পরিশোধিত' : `বকেয়া: ৳${due}`}</Text></View>
              <Text style={s.fDet}>মোবাইল: {item.phone} | মোট: ৳{total} | জমা: ৳{item.paid}</Text>
              <TouchableOpacity style={s.rBtn} onPress={() => shareReceipt(item)}><Text style={s.rTxt}>রসিদ শেয়ার করুন</Text></TouchableOpacity>
            </View>
          );
        })}
        <View style={s.creditBox}><Text style={s.creditSub}>Developed by</Text><Text style={s.creditName}>{OWNER_NAME}</Text></View>
      </ScrollView>
      <PayModal visible={showPayModal} onClose={() => setShowPayModal(false)} payNumber={PAYMENT_NUMBER} payMethod={payMethod} setPayMethod={setPayMethod} trxId={trxId} setTrxId={setTrxId} onSubmit={submitPayment} />
    </SafeAreaView>
  );
}
