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
    setEditId(null); setFlatNo(''); setTenant(''); setPhone('');
    setAdvance(''); setRent(''); setGasBill(''); setCurrentBill('');
    setMoilaBill(''); setOtherBill(''); setPaid(''); setPaidDate(getTodayDate());
    setShowForm(false);
  };

  const handleOpenAddForm = () => {
    if (showForm) { resetForm(); return; }
    if (!isPro && flats.length >= 3) return setShowPayModal(true);
    setEditId(null); setPaidDate(getTodayDate()); setShowForm(true);
  };

  const startEdit = (item) => {
    setEditId(item.id); setFlatNo(item.flat_no); setTenant(item.tenant);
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
    const paidAmount = Number(paid) || 0;

    const itemData = {
      user_id: user.id, flat_no: flatNo, tenant, phone: phone || 'N/A',
      advance: Number(advance) || 0, rent: Number(rent) || 0,
      gas_bill: gBill, current_bill: cBill, moila_bill: mBill, other_bill: oBill,
      utility: gBill + cBill + mBill + oBill,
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
    const ok = Platform.OS === 'web' ? window.confirm('আপনি কি নিশ্চিত যে ডিলিট করতে চান?') : true;
    if (!ok) return;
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
    const msg = `🏠 ${APP_NAME}\nফ্ল্যাট: ${item.flat_no} | ভাড়াটিয়া: ${item.tenant}\nঅ্যাডভান্স: ৳${item.advance || 0}\nভাড়া: ৳${item.rent || 0} | গ্যাস: ৳${item.gas_bill || 0} | কারেন্ট: ৳${item.current_bill || 0}\nময়লা: ৳${item.moila_bill || 0} | অন্যান্য: ৳${item.other_bill || 0}\nমোট: ৳${total} | জমা: ৳${item.paid || 0} (${item.paid_date || '-'})\nবকেয়া: ৳${due > 0 ? due : 0}\n\nDeveloped by ${OWNER_NAME}`;
    try { await Share.share({ message: msg }); } catch (e) {}
  };

  const totalRent = flats.reduce((sum, i) => sum + getItemTotal(i), 0);
  const totalCollected = flats.reduce((sum, i) => sum + Number(i.paid || 0), 0);
  const totalDue = totalRent - totalCollected;

  if (!user) {
    return React.createElement(SafeAreaView, { style: s.authBox },
      React.createElement(Text, { style: s.logo }, `🏠 ${APP_NAME}`),
      React.createElement(Text, { style: s.sub }, 'সব বাড়ির মালিকদের সহজ হিসাব খাতা'),
      React.createElement(View, { style: s.card },
        React.createElement(Text, { style: s.title }, isRegister ? 'নতুন অ্যাকাউন্ট খুলুন' : 'লগইন করুন'),
        React.createElement(TextInput, { style: s.input, placeholder: 'ইমেইল দিন', value: email, onChangeText: setEmail, autoCapitalize: 'none' }),
        React.createElement(TextInput, { style: s.input, placeholder: 'পাসওয়ার্ড দিন (কমপক্ষে ৬ অক্ষর)', value: password, onChangeText: setPassword, secureTextEntry: true }),
        React.createElement(TouchableOpacity, { style: s.btn, onPress: handleAuth, disabled: loading },
          React.createElement(Text, { style: s.btnTxt }, loading ? 'অপেক্ষা করুন...' : isRegister ? 'সাইন আপ করুন' : 'প্রবেশ করুন')
        ),
        React.createElement(TouchableOpacity, { onPress: () => setIsRegister(!isRegister) },
          React.createElement(Text, { style: s.link }, isRegister ? 'আগে থেকেই অ্যাকাউন্ট আছে? লগইন করুন' : 'নতুন ব্যবহারকারী? ফ্রি অ্যাকাউন্ট খুলুন')
        )
      ),
      React.createElement(View, { style: s.creditBox },
        React.createElement(Text, { style: s.creditSub }, 'Developed by'),
        React.createElement(Text, { style: s.creditName }, OWNER_NAME)
      )
    );
  }

  return React.createElement(SafeAreaView, { style: s.container },
    React.createElement(View, { style: s.header },
      React.createElement(View, null,
        React.createElement(Text, { style: s.hTitle }, `🏠 ${APP_NAME} ${isPro ? 'PRO' : ''}`),
        React.createElement(Text, { style: s.hSub }, isPro ? 'আনলিমিটেড প্ল্যান সক্রিয়' : `ফ্রি প্ল্যান (${flats.length}/3টি ফ্ল্যাট)`)
      ),
      React.createElement(TouchableOpacity, { onPress: () => setUser(null), style: s.outBtn },
        React.createElement(Text, { style: s.outTxt }, 'লগআউট')
      )
    ),
    React.createElement(ScrollView, { contentContainerStyle: s.pad },
      !isPro && React.createElement(TouchableOpacity, { style: s.proBanner, onPress: () => setShowPayModal(true) },
        React.createElement(Text, { style: s.proBannerTxt }, payStatus === 'pending' ? 'আপনার 99 টাকা পেমেন্ট যাচাই চলছে...' : 'আনলিমিটেড ফ্ল্যাট যোগ করতে Pro নিন (মাত্র 99 টাকা/মাস)')
      ),
      React.createElement(View, { style: s.row },
        React.createElement(View, { style: [s.stat, { backgroundColor: '#E3F2FD' }] }, React.createElement(Text, { style: s.sLbl }, 'মোট বিল'), React.createElement(Text, { style: s.sVal }, `৳${totalRent}`)),
        React.createElement(View, { style: [s.stat, { backgroundColor: '#E8F5E9' }] }, React.createElement(Text, { style: s.sLbl }, 'আদায়'), React.createElement(Text, { style: [s.sVal, { color: '#2E7D32' }] }, `৳${totalCollected}`)),
        React.createElement(View, { style: [s.stat, { backgroundColor: '#FFEBEE' }] }, React.createElement(Text, { style: s.sLbl }, 'বকেয়া'), React.createElement(Text, { style: [s.sVal, { color: '#C62828' }] }, `৳${totalDue > 0 ? totalDue : 0}`))
      ),
      React.createElement(TouchableOpacity, { style: s.addBtn, onPress: handleOpenAddForm },
        React.createElement(Text, { style: s.btnTxt }, showForm ? 'ফর্ম বন্ধ করুন' : '+ নতুন ফ্ল্যাট / ভাড়াটিয়া যোগ করুন')
      ),
      showForm && React.createElement(View, { style: s.card },
        React.createElement(Text, { style: s.title }, editId ? 'ফ্ল্যাটের তথ্য এডিট করুন' : 'নতুন ফ্ল্যাটের তথ্য দিন'),
        React.createElement(TextInput, { style: s.input, placeholder: 'ফ্ল্যাট নং (যেমন: 3-A)', value: flatNo, onChangeText: setFlatNo }),
        React.createElement(TextInput, { style: s.input, placeholder: 'ভাড়াটিয়ার নাম', value: tenant, onChangeText: setTenant }),
        React.createElement(TextInput, { style: s.input, placeholder: 'মোবাইল নম্বর', keyboardType: 'phone-pad', value: phone, onChangeText: setPhone }),
        React.createElement(TextInput, { style: s.input, placeholder: 'অ্যাডভান্স জমা (টাকা)', keyboardType: 'numeric', value: advance, onChangeText: setAdvance }),
        React.createElement(TextInput, { style: s.input, placeholder: 'মাসিক ভাড়া (টাকা)', keyboardType: 'numeric', value: rent, onChangeText: setRent }),
        React.createElement(TextInput, { style: s.input, placeholder: 'গ্যাস বিল (টাকা)', keyboardType: 'numeric', value: gasBill, onChangeText: setGasBill }),
        React.createElement(TextInput, { style: s.input, placeholder: 'কারেন্ট বিল (টাকা)', keyboardType: 'numeric', value: currentBill, onChangeText: setCurrentBill }),
        React.createElement(TextInput, { style: s.input, placeholder: 'ময়লা বিল (টাকা)', keyboardType: 'numeric', value: moilaBill, onChangeText: setMoilaBill }),
        React.createElement(TextInput, { style: s.input, placeholder: 'অন্যান্য বিল (টাকা)', keyboardType: 'numeric', value: otherBill, onChangeText: setOtherBill }),
        React.createElement(TextInput, { style: s.input, placeholder: 'কত টাকা জমা দিয়েছে?', keyboardType: 'numeric', value: paid, onChangeText: setPaid }),
        React.createElement(TextInput, { style: s.input, placeholder: 'জমা দেওয়ার তারিখ (DD/MM/YYYY)', value: paidDate, onChangeText: setPaidDate }),
        React.createElement(TouchableOpacity, { style: s.btn, onPress: saveFlat },
          React.createElement(Text, { style: s.btnTxt }, editId ? 'আপডেট করুন' : 'সেভ করুন')
        )
      ),
      React.createElement(Text, { style: s.secTitle }, `ফ্ল্যাট তালিকা (${flats.length}টি)`),
      flats.map((item) => {
        const total = getItemTotal(item);
        const due = total - Number(item.paid || 0);
        return React.createElement(View, { key: item.id, style: s.fCard },
          React.createElement(View, { style: s.fTop },
            React.createElement(Text, { style: s.fTitle }, `${item.flat_no} - ${item.tenant}`),
            React.createElement(Text, { style: [s.badge, { backgroundColor: due <= 0 ? '#C8E6C9' : '#FFCDD2', color: due <= 0 ? '#1B5E20' : '#B71C1C' }] }, due <= 0 ? 'পরিশোধিত' : `বকেয়া: ৳${due}`)
          ),
          React.createElement(Text, { style: s.fDet }, `মোবাইল: ${item.phone} | অ্যাডভান্স: ৳${item.advance || 0}`),
          React.createElement(Text, { style: s.fDet }, `ভাড়া: ৳${item.rent || 0} | গ্যাস: ৳${item.gas_bill || 0} | কারেন্ট: ৳${item.current_bill || 0}`),
          React.createElement(Text, { style: s.fDet }, `ময়লা: ৳${item.moila_bill || 0} | অন্যান্য: ৳${item.other_bill || 0} | মোট: ৳${total}`),
          React.createElement(Text, { style: s.fDet }, `জমা: ৳${item.paid || 0} ${Number(item.paid) > 0 && item.paid_date ? `(তারিখ: ${item.paid_date})` : ''}`),
