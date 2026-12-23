import React, { useState, useEffect } from 'react';
import { SafeAreaView, View, Text, TextInput, TouchableOpacity, Alert, ScrollView, Share, Platform } from 'react-native';
import { createClient } from '@supabase/supabase-js';
import PayModal from './PayModal';
import { s } from './styles';

const APP_NAME = 'BariGo', OWNER_NAME = 'SaGor', PAYMENT_NUMBER = '01611444900 (bKash Send Money)';
const SUPABASE_URL = 'https://' + ['wmyrqlnoevdjigoevmey', 'supabase', 'co'].join('.');
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndteXJxbG5vZXZkamlnb2V2bWV5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc5OTk5NzAsImV4cCI6MjExMzU3NTk3MH0.lfAJVEfXII2RcPG_js0__8HxbvJoViuKixY0Mk1M6Kc';
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const h = React.createElement;
const showMsg = (t, m) => (Platform.OS === 'web' ? window.alert(t + ': ' + m) : Alert.alert(t, m));
const getToday = () => { const d = new Date(); return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`; };

export default function App() {
  const [user, setUser] = useState(null), [email, setEmail] = useState(''), [password, setPassword] = useState(''), [isRegister, setIsRegister] = useState(false), [loading, setLoading] = useState(false);
  const [flats, setFlats] = useState([]), [isPro, setIsPro] = useState(false), [payStatus, setPayStatus] = useState('free');
  const [flatNo, setFlatNo] = useState(''), [tenant, setTenant] = useState(''), [phone, setPhone] = useState(''), [advance, setAdvance] = useState(''), [rent, setRent] = useState('');
  const [gasBill, setGasBill] = useState(''), [currentBill, setCurrentBill] = useState(''), [moilaBill, setMoilaBill] = useState(''), [otherBill, setOtherBill] = useState('');
  const [paid, setPaid] = useState(''), [paidDate, setPaidDate] = useState(getToday()), [showForm, setShowForm] = useState(false), [editId, setEditId] = useState(null);
  const [showPayModal, setShowPayModal] = useState(false), [payMethod, setPayMethod] = useState('bKash'), [trxId, setTrxId] = useState('');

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
      const { data, error } = isRegister ? await supabase.auth.signUp({ email: email.trim(), password: password.trim() }) : await supabase.auth.signInWithPassword({ email: email.trim(), password: password.trim() });
      setLoading(false);
      if (error) return showMsg('সমস্যা', error.message);
      if (data?.user) setUser(data.user);
      else { showMsg('সফল', 'অ্যাকাউন্ট তৈরি হয়েছে! এবার লগইন করুন।'); setIsRegister(false); }
    } catch (err) { setLoading(false); showMsg('নেটওয়ার্ক সমস্যা', err.message); }
  };

  const resetForm = () => {
    setEditId(null); setFlatNo(''); setTenant(''); setPhone(''); setAdvance(''); setRent(''); setGasBill(''); setCurrentBill(''); setMoilaBill(''); setOtherBill(''); setPaid(''); setPaidDate(getToday()); setShowForm(false);
  };

  const handleOpenAddForm = () => {
    if (showForm) return resetForm();
    if (!isPro && flats.length >= 3) return setShowPayModal(true);
    setEditId(null); setPaidDate(getToday()); setShowForm(true);
  };

  const startEdit = (item) => {
    setEditId(item.id); setFlatNo(item.flat_no); setTenant(item.tenant); setPhone(item.phone === 'N/A' ? '' : item.phone);
    setAdvance(item.advance ? String(item.advance) : ''); setRent(item.rent ? String(item.rent) : ''); setGasBill(item.gas_bill ? String(item.gas_bill) : '');
    setCurrentBill(item.current_bill ? String(item.current_bill) : ''); setMoilaBill(item.moila_bill ? String(item.moila_bill) : '');
    setOtherBill(item.other_bill ? String(item.other_bill) : ''); setPaid(item.paid ? String(item.paid) : ''); setPaidDate(item.paid_date || getToday()); setShowForm(true);
  };

  const saveFlat = async () => {
    if (!flatNo || !tenant || !rent) return showMsg('তথ্য অসম্পূর্ণ', 'ফ্ল্যাট নং, ভাড়াটিয়ার নাম এবং মাসিক ভাড়া দিন');
    const g = Number(gasBill) || 0, c = Number(currentBill) || 0, m = Number(moilaBill) || 0, o = Number(otherBill) || 0, paidAmt = Number(paid) || 0;
    const itemData = { user_id: user.id, flat_no: flatNo, tenant, phone: phone || 'N/A', advance: Number(advance) || 0, rent: Number(rent) || 0, gas_bill: g, current_bill: c, moila_bill: m, other_bill: o, utility: g + c + m + o, paid: paidAmt, paid_date: paidAmt > 0 ? (paidDate.trim() || getToday()) : 'বাকি' };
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
    if (Platform.OS === 'web' && !window.confirm('আপনি কি নিশ্চিত যে ডিলিট করতে চান?')) return;
    const { error } = await supabase.from('flats').delete().eq('id', id);
    if (error) return showMsg('ডিলিট হয়নি', error.message);
    setFlats(flats.filter((item) => item.id !== id));
  };

  const submitPayment = async () => {
    if (!trxId.trim()) return showMsg('TrxID দিন', 'টাকা পাঠানোর পর TrxID লিখুন');
    const { error } = await supabase.from('profiles').update({ trx_id: trxId, payment_method: payMethod, status: 'pending' }).eq('id', user.id);
    if (error) return showMsg('সমস্যা', error.message);
    setPayStatus('pending'); setShowPayModal(false); showMsg('ধন্যবাদ!', 'পেমেন্ট তথ্য জমা হয়েছে। যাচাই করে শীঘ্রই Pro চালু করা হবে।');
  };

  const getItemTotal = (i) => {
    const bills = (Number(i.gas_bill) || 0) + (Number(i.current_bill) || 0) + (Number(i.moila_bill) || 0) + (Number(i.other_bill) || 0);
    return Number(i.rent || 0) + (bills > 0 ? bills : Number(i.utility || 0));
  };

  const shareReceipt = async (item) => {
    const total = getItemTotal(item), due = total - Number(item.paid || 0);
    const msg = `🏠 ${APP_NAME}\nফ্ল্যাট: ${item.flat_no} | ভাড়াটিয়া: ${item.tenant}\nঅ্যাডভান্স: ৳${item.advance || 0}\nভাড়া: ৳${item.rent || 0} | গ্যাস: ৳${item.gas_bill || 0} | কারেন্ট: ৳${item.current_bill || 0}\nময়লা: ৳${item.moila_bill || 0} | অন্যান্য: ৳${item.other_bill || 0}\nমোট: ৳${total} | জমা: ৳${item.paid || 0} (${item.paid_date || '-'})\nবকেয়া: ৳${due > 0 ? due : 0}\n\nDeveloped by ${OWNER_NAME}`;
    try { await Share.share({ message: msg }); } catch (e) {}
  };

  const totalRent = flats.reduce((sum, i) => sum + getItemTotal(i), 0), totalCollected = flats.reduce((sum, i) => sum + Number(i.paid || 0), 0), totalDue = totalRent - totalCollected;

  if (!user) {
    return h(SafeAreaView, { style: s.authBox },
      h(Text, { style: s.logo }, `🏠 ${APP_NAME}`), h(Text, { style: s.sub }, 'সব বাড়ির মালিকদের সহজ হিসাব খাতা'),
      h(View, { style: s.card },
        h(Text, { style: s.title }, isRegister ? 'নতুন অ্যাকাউন্ট খুলুন' : 'লগইন করুন'),
        h(TextInput, { style: s.input, placeholder: 'ইমেইল দিন', value: email, onChangeText: setEmail, autoCapitalize: 'none' }),
        h(TextInput, { style: s.input, placeholder: 'পাসওয়ার্ড দিন (কমপক্ষে ৬ অক্ষর)', value: password, onChangeText: setPassword, secureTextEntry: true }),
        h(TouchableOpacity, { style: s.btn, onPress: handleAuth, disabled: loading }, h(Text, { style: s.btnTxt }, loading ? 'অপেক্ষা করুন...' : isRegister ? 'সাইন আপ করুন' : 'প্রবেশ করুন')),
        h(TouchableOpacity, { onPress: () => setIsRegister(!isRegister) }, h(Text, { style: s.link }, isRegister ? 'আগে থেকেই অ্যাকাউন্ট আছে? লগইন করুন' : 'নতুন ব্যবহারকারী? ফ্রি অ্যাকাউন্ট খুলুন'))
      ),
      h(View, { style: s.creditBox }, h(Text, { style: s.creditSub }, 'Developed by'), h(Text, { style: s.creditName }, OWNER_NAME))
    );
  }

  return h(SafeAreaView, { style: s.container },
    h(View, { style: s.header },
      h(View, null, h(Text, { style: s.hTitle }, `🏠 ${APP_NAME} ${isPro ? 'PRO' : ''}`), h(Text, { style: s.hSub }, isPro ? 'আনলিমিটেড প্ল্যান সক্রিয়' : `ফ্রি প্ল্যান (${flats.length}/3টি ফ্ল্যাট)`)),
      h(TouchableOpacity, { onPress: () => setUser(null), style: s.outBtn }, h(Text, { style: s.outTxt }, 'লগআউট'))
    ),
    h(ScrollView, { contentContainerStyle: s.pad },
      !isPro && h(TouchableOpacity, { style: s.proBanner, onPress: () => setShowPayModal(true) }, h(Text, { style: s.proBannerTxt }, payStatus === 'pending' ? 'আপনার 99 টাকা পেমেন্ট যাচাই চলছে...' : 'আনলিমিটেড ফ্ল্যাট যোগ করতে Pro নিন (মাত্র 99 টাকা/মাস)')),
      h(View, { style: s.row },
        h(View, { style: [s.stat, { backgroundColor: '#E3F2FD' }] }, h(Text, { style: s.sLbl }, 'মোট বিল'), h(Text, { style: s.sVal }, `৳${totalRent}`)),
        h(View, { style: [s.stat, { backgroundColor: '#E8F5E9' }] }, h(Text, { style: s.sLbl }, 'আদায়'), h(Text, { style: [s.sVal, { color: '#2E7D32' }] }, `৳${totalCollected}`)),
        h(View, { style: [s.stat, { backgroundColor: '#FFEBEE' }] }, h(Text, { style: s.sLbl }, 'বকেয়া'), h(Text, { style: [s.sVal, { color: '#C62828' }] }, `৳${totalDue > 0 ? totalDue : 0}`))
      ),
