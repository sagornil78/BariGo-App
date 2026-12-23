import React, { useState, useEffect } from 'react';
import { SafeAreaView, View, Text, TextInput, TouchableOpacity, Alert, ScrollView, Share, Platform } from 'react-native';
import { createClient } from '@supabase/supabase-js';
import PayModal from './PayModal';
import { s } from './styles';

const APP_NAME = 'BariGo';
const OWNER_NAME = 'SaGor';
const PAYMENT_NUMBER = '01611444900 (bKash Send Money)';
const SUPABASE_URL = 'https://' + ['wmyrqlnoevdjigoevmey', 'supabase', 'co'].join('.');
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndteXJxbG5vZXZkamlnb2V2bWV5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc5OTk5NzAsImV4cCI6MjExMzU3NTk3MH0.lfAJVEfXII2RcPG_js0__8HxbvJoViuKixY0Mk1M6Kc';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const showMsg = (title, msg) => {
  if (Platform.OS === 'web') window.alert(title + ': ' + msg);
  else Alert.alert(title, msg);
};

const getTodayDate = () => {
  const d = new Date();
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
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
  const [advance, setAdvance] = useState('');
  const [rent, setRent] = useState('');
  const [gasBill, setGasBill] = useState('');
  const [currentBill, setCurrentBill] = useState('');
  const [moilaBill, setMoilaBill] = useState('');
  const [otherBill, setOtherBill] = useState('');
  const [paid, setPaid] = useState('');
  const [paidDate, setPaidDate] = useState(getTodayDate());

  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [showPayModal, setShowPayModal] = useState(false);
  const [payMethod, setPayMethod] = useState('bKash');
  const [trxId, setTrxId] = useState('');

  useEffect(() => { if (user) fetchData(); }, [user]);

  const fetchData = async () => {
    const { data: f } = await supabase.from('flats').select('*').eq('user_id', user.id).order('created_at', { ascending: false });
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

  const resetForm = () => {
    setEditId(null);
    setFlatNo('');
    setTenant('');
    setPhone('');
    setAdvance('');
    setRent('');
    setGasBill('');
    setCurrentBill('');
    setMoilaBill('');
    setOtherBill('');
    setPaid('');
    setPaidDate(getTodayDate());
    setShowForm(false);
  };

  const handleOpenAddForm = () => {
    if (showForm) {
      resetForm();
      return;
    }
    if (!isPro && flats.length >= 3) return setShowPayModal(true);
    setEditId(null);
    setPaidDate(getTodayDate());
    setShowForm(true);
  };

  const startEdit = (item) => {
    setEditId(item.id);
    setFlatNo(item.flat_no);
    setTenant(item.tenant);
    setPhone(item.phone === 'N/A' ? '' : item.phone);
    setAdvance(item.advance ? String(item.advance) : '');
    setRent(item.rent ? String(item.rent) : '');
    setGasBill(item.gas_bill ? String(item.gas_bill) : '');
    setCurrentBill(item.current_bill ? String(item.current_bill) : '');
    setMoilaBill(item.moila_bill ? String(item.moila_bill) : '');
    setOtherBill(item.other_bill ? String(item.other_bill) : '');
    setPaid(item.paid ? String(item.paid) : '');
    setPaidDate(item.paid_date || getTodayDate());
    setShowForm(true);
  };

  const saveFlat = async () => {
    if (!flatNo || !tenant || !rent) return showMsg('তথ্য অসম্পূর্ণ', 'ফ্ল্যাট নং, ভাড়াটিয়ার নাম এবং মাসিক ভাড়া দিন');
    
    const gBill = Number(gasBill) || 0;
    const cBill = Number(currentBill) || 0;
    const mBill = Number(moilaBill) || 0;
    const oBill = Number(otherBill) || 0;
    const totalUtility = gBill + cBill + mBill + oBill;
    const paidAmount = Number(paid) || 0;

    const itemData = {
      user_id: user.id,
      flat_no: flatNo,
      tenant,
      phone: phone || 'N/A',
      advance: Number(advance) || 0,
      rent: Number(rent) || 0,
      gas_bill: gBill,
      current_bill: cBill,
      moila_bill: mBill,
      other_bill: oBill,
      utility: totalUtility,
      paid: paidAmount,
      paid_date: paidAmount > 0 ? (paidDate.trim() || getTodayDate()) : 'বাকি'
    };

    if (editId) {
      const { data, error } = await supabase.from('flats').update(itemData).eq('id', editId).select();
      if (error) return showMsg('আপডেট হয়নি', error.message);
      if (data) setFlats(flats.map((f) => (f.id === editId ? data[0] : f)));
      showMsg('সফল', 'তথ্য আপডেট হয়েছে!');
    } else {
      const { data, error } = await supabase.from('flats').insert([itemData]).select();
      if (error) return showMsg('সেভ হয়নি', error.message);
      if (data) setFlats([data[0], ...flats]);
    }
    resetForm();
  };

  const deleteFlat = async (id) => {
    const confirmDelete = Platform.OS === 'web'
      ? window.confirm('আপনি কি নিশ্চিত যে এই ফ্ল্যাটটি ডিলিট করতে চান?')
      : true;
    if (!confirmDelete) return;

    const { error } = await supabase.from('flats').delete().eq('id', id);
    if (error) return showMsg('ডিলিট হয়নি', error.message);
    setFlats(flats.filter((item) => item.id !== id));
  };

  const submitPayment = async () => {
    if (!trxId.trim()) return showMsg('TrxID দিন', 'টাকা পাঠানোর পর TrxID লিখুন');
    const { error } = await supabase.from('profiles').update({ trx_id: trxId, payment_method: payMethod, status: 'pending' }).eq('id', user.id);
    if (error) return showMsg('সমস্যা', error.message);
    setPayStatus('pending'); setShowPayModal(false);
    showMsg('ধন্যবাদ!', 'পেমেন্ট তথ্য জমা হয়েছে। যাচাই করে শীঘ্রই Pro চালু করা হবে।');
  };

  const getItemTotal = (item) => {
    const bills = (Number(item.gas_bill) || 0) + (Number(item.current_bill) || 0) + (Number(item.moila_bill) || 0) + (Number(item.other_bill) || 0);
    return Number(item.rent || 0) + (bills > 0 ? bills : Number(item.utility || 0));
  };

  const shareReceipt = async (item) => {
    const total = getItemTotal(item);
    const due = total - Number(item.paid || 0);
    const msg = `🏠 ${APP_NAME} - ভাড়ার রসিদ\n` +
      `ফ্ল্যাট: ${item.flat_no} | ভাড়াটিয়া: ${item.tenant}\n` +
      `অ্যাডভান্স জমা: ৳${item.advance || 0}\n` +
      `--------------------------\n` +
      `মাসিক ভাড়া: ৳${item.rent || 0}\n` +
      `গ্যাস বিল: ৳${item.gas_bill || 0}\n` +
      `কারেন্ট বিল: ৳${item.current_bill || 0}\n` +
      `ময়লা বিল: ৳${item.moila_bill || 0}\n` +
      `অন্যান্য বিল: ৳${item.other_bill || 0}\n` +
      `--------------------------\n` +
      `মোট বিল: ৳${total}\n` +
      `জমা: ৳${item.paid || 0} (${item.paid_date || '-'})\n` +
      `বকেয়া: ৳${due > 0 ? due : 0}\n\n` +
      `Developed by ${OWNER_NAME}`;
    try { await Share.share({ message: msg }); } catch (e) {}
  };

  const totalRent = flats.reduce((sum, i) => sum + getItemTotal(i), 0);
  const totalCollected = flats.reduce((sum, i) => sum + Number(i.paid || 0), 0);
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
        <View>
          <Text style={s.hTitle}>🏠 {APP_NAME} {isPro ? 'PRO' : ''}</Text>
          <Text style={s.hSub}>{isPro ? 'আনলিমিটেড প্ল্যান সক্রিয়' : `ফ্রি প্ল্যান (${flats.length}/3টি ফ্ল্যাট)`}</Text>
        </View>
        <TouchableOpacity onPress={() => setUser(null)} style={s.outBtn}>
          <Text style={s.outTxt}>লগআউট</Text>
