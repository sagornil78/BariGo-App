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

const getToday = () => {
  const d = new Date();
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
};
const getCurrentMonth = () => {
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const d = new Date();
  return `${months[d.getMonth()]} ${d.getFullYear()}`;
};

export default function App() {
  const [user, setUser] = useState(null), [email, setEmail] = useState(''), [password, setPassword] = useState(''), [isRegister, setIsRegister] = useState(false), [loading, setLoading] = useState(false);
  const [flats, setFlats] = useState([]), [isPro, setIsPro] = useState(false), [payStatus, setPayStatus] = useState('free'), [proExpiry, setProExpiry] = useState('');
  const [filter, setFilter] = useState('all'), [search, setSearch] = useState('');

  const [flatNo, setFlatNo] = useState(''), [tenant, setTenant] = useState(''), [phone, setPhone] = useState(''), [nid, setNid] = useState('');
  const [joinDate, setJoinDate] = useState(getToday()), [billingMonth, setBillingMonth] = useState(getCurrentMonth());
  const [advance, setAdvance] = useState(''), [rent, setRent] = useState(''), [gasBill, setGasBill] = useState(''), [currentBill, setCurrentBill] = useState('');
  const [moilaBill, setMoilaBill] = useState(''), [otherBill, setOtherBill] = useState(''), [paid, setPaid] = useState(''), [paidDate, setPaidDate] = useState(getToday());
  const [showForm, setShowForm] = useState(false), [editId, setEditId] = useState(null), [showPayModal, setShowPayModal] = useState(false), [payMethod, setPayMethod] = useState('bKash'), [trxId, setTrxId] = useState('');

  useEffect(() => { if (user) fetchData(); }, [user]);

  const fetchData = async () => {
    const { data: f } = await supabase.from('flats').select('*').eq('user_id', user.id).order('created_at', { ascending: false });
    if (f) setFlats(f);
    const { data: p } = await supabase.from('profiles').select('*').eq('id', user.id).single();
    if (p) {
      let activePro = p.is_pro;
      if (activePro && p.pro_expiry) {
        const exp = new Date(p.pro_expiry);
        if (!isNaN(exp) && new Date() > exp) {
          activePro = false;
          await supabase.from('profiles').update({ is_pro: false, status: 'expired' }).eq('id', user.id);
        }
      }
      setIsPro(activePro); setPayStatus(p.status); setProExpiry(p.pro_expiry || '');
    } else {
      await supabase.from('profiles').insert([{ id: user.id, email: user.email, is_pro: false, status: 'free' }]);
    }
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
    setEditId(null); setFlatNo(''); setTenant(''); setPhone(''); setNid(''); setJoinDate(getToday()); setBillingMonth(getCurrentMonth());
    setAdvance(''); setRent(''); setGasBill(''); setCurrentBill(''); setMoilaBill(''); setOtherBill(''); setPaid(''); setPaidDate(getToday()); setShowForm(false);
  };

  const handleOpenAddForm = () => {
    if (showForm) return resetForm();
    if (!isPro && flats.length >= 3) return setShowPayModal(true);
    setEditId(null); setJoinDate(getToday()); setBillingMonth(getCurrentMonth()); setPaidDate(getToday()); setShowForm(true);
  };

  const startEdit = (item) => {
    setEditId(item.id); setFlatNo(item.flat_no); setTenant(item.tenant); setPhone(item.phone === 'N/A' ? '' : item.phone); setNid(item.nid || '');
    setJoinDate(item.join_date || getToday()); setBillingMonth(item.billing_month || getCurrentMonth());
    setAdvance(item.advance ? String(item.advance) : ''); setRent(item.rent ? String(item.rent) : ''); setGasBill(item.gas_bill ? String(item.gas_bill) : '');
    setCurrentBill(item.current_bill ? String(item.current_bill) : ''); setMoilaBill(item.moila_bill ? String(item.moila_bill) : '');
    setOtherBill(item.other_bill ? String(item.other_bill) : ''); setPaid(item.paid ? String(item.paid) : ''); setPaidDate(item.paid_date || getToday()); setShowForm(true);
  };
  const saveFlat = async () => {
    if (!flatNo || !tenant || !rent) return showMsg('তথ্য অসম্পূর্ণ', 'ফ্ল্যাট নং, ভাড়াটিয়ার নাম এবং মাসিক ভাড়া দিন');
    const g = Number(gasBill) || 0, c = Number(currentBill) || 0, m = Number(moilaBill) || 0, o = Number(otherBill) || 0, paidAmt = Number(paid) || 0;
    const itemData = {
      user_id: user.id, flat_no: flatNo, tenant, phone: phone || 'N/A', nid: nid || 'N/A',
      join_date: joinDate.trim() || getToday(), billing_month: billingMonth.trim() || getCurrentMonth(),
      advance: Number(advance) || 0, rent: Number(rent) || 0, gas_bill: g, current_bill: c, moila_bill: m, other_bill: o,
      utility: g + c + m + o, paid: paidAmt, paid_date: paidAmt > 0 ? (paidDate.trim() || getToday()) : 'বাকি'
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
    const msg = `🏠 ${APP_NAME} (${item.billing_month || getCurrentMonth()})\nফ্ল্যাট: ${item.flat_no} | ভাড়াটিয়া: ${item.tenant}\nNID: ${item.nid || 'N/A'} | ওঠার তারিখ: ${item.join_date || '-'}\nঅ্যাডভান্স: ৳${item.advance || 0}\nভাড়া: ৳${item.rent || 0} | গ্যাস: ৳${item.gas_bill || 0} | কারেন্ট: ৳${item.current_bill || 0}\nময়লা: ৳${item.moila_bill || 0} | অন্যান্য: ৳${item.other_bill || 0}\nমোট: ৳${total} | জমা: ৳${item.paid || 0} (${item.paid_date || '-'})\nবকেয়া: ৳${due > 0 ? due : 0}\n\nDeveloped by ${OWNER_NAME}`;
    try { await Share.share({ message: msg }); } catch (e) {}
  };

  const totalRent = flats.reduce((sum, i) => sum + getItemTotal(i), 0);
  const totalCollected = flats.reduce((sum, i) => sum + Number(i.paid || 0), 0);
  const totalDue = totalRent - totalCollected;
  const totalAdvance = flats.reduce((sum, i) => sum + Number(i.advance || 0), 0);
  const paidCount = flats.filter((i) => getItemTotal(i) - Number(i.paid || 0) <= 0).length;
  const dueCount = flats.length - paidCount;

  const filteredFlats = flats.filter((item) => {
    const due = getItemTotal(item) - Number(item.paid || 0);
    if (filter === 'paid' && due > 0) return false;
    if (filter === 'due' && due <= 0) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (item.flat_no || '').toLowerCase().includes(q) || (item.tenant || '').toLowerCase().includes(q) || (item.phone || '').includes(q);
    }
    return true;
  });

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
      h(View, null,
        h(Text, { style: s.hTitle }, `🏠 ${APP_NAME} ${isPro ? 'PRO' : ''}`),
        h(Text, { style: s.hSub }, isPro ? (proExpiry ? `মেয়াদ: ${proExpiry}` : 'আনলিমিটেড প্ল্যান সক্রিয়') : `ফ্রি প্ল্যান (${flats.length}/3টি ফ্ল্যাট)`)
      ),
      h(TouchableOpacity, { onPress: () => setUser(null), style: s.outBtn }, h(Text, { style: s.outTxt }, 'লগআউট'))
    ),
    h(ScrollView, { contentContainerStyle: s.pad },
      !isPro && h(TouchableOpacity, { style: s.proBanner, onPress: () => setShowPayModal(true) }, h(Text, { style: s.proBannerTxt }, payStatus === 'pending' ? 'আপনার 99 টাকা পেমেন্ট যাচাই চলছে...' : 'আনলিমিটেড ফ্ল্যাট যোগ করতে Pro নিন (মাত্র 99 টাকা/মাস)')),
      h(View, { style: s.row },
        h(View, { style: [s.stat, { backgroundColor: '#E3F2FD' }] }, h(Text, { style: s.sLbl }, 'মোট বিল'), h(Text, { style: s.sVal }, `৳${totalRent}`)),
        h(View, { style: [s.stat, { backgroundColor: '#E8F5E9' }] }, h(Text, { style: s.sLbl }, 'আদায়'), h(Text, { style: [s.sVal, { color: '#2E7D32' }] }, `৳${totalCollected}`)),
        h(View, { style: [s.stat, { backgroundColor: '#FFEBEE' }] }, h(Text, { style: s.sLbl }, 'বকেয়া'), h(Text, { style: [s.sVal, { color: '#C62828' }] }, `৳${totalDue > 0 ? totalDue : 0}`))
      ),
      h(View, { style: [s.row, { marginTop: 8 }] },
        h(View, { style: [s.stat, { backgroundColor: '#F3E5F5' }] }, h(Text, { style: s.sLbl }, 'মোট অ্যাডভান্স'), h(Text, { style: [s.sVal, { color: '#6A1B9A' }] }, `৳${totalAdvance}`)),
        h(View, { style: [s.stat, { backgroundColor: '#E0F2F1' }] }, h(Text, { style: s.sLbl }, 'পরিশোধিত ফ্ল্যাট'), h(Text, { style: [s.sVal, { color: '#00695C' }] }, `${paidCount}টি`)),
        h(View, { style: [s.stat, { backgroundColor: '#FFF3E0' }] }, h(Text, { style: s.sLbl }, 'বকেয়া ফ্ল্যাট'), h(Text, { style: [s.sVal, { color: '#E65100' }] }, `${dueCount}টি`))
      ),
      h(TouchableOpacity, { style: s.addBtn, onPress: handleOpenAddForm }, h(Text, { style: s.btnTxt }, showForm ? 'ফর্ম বন্ধ করুন' : '+ নতুন ফ্ল্যাট / ভাড়াটিয়া যোগ করুন')),
      showForm && h(View, { style: s.card },
        h(Text, { style: s.title }, editId ? 'ফ্ল্যাটের তথ্য এডিট করুন' : 'নতুন ফ্ল্যাটের তথ্য দিন'),
        h(TextInput, { style: s.input, placeholder: 'কোন মাসের ভাড়া (যেমন: December 2026)', value: billingMonth, onChangeText: setBillingMonth }),
        h(TextInput, { style: s.input, placeholder: 'ফ্ল্যাট নং (যেমন: 3-A)', value: flatNo, onChangeText: setFlatNo }),
        h(TextInput, { style: s.input, placeholder: 'ভাড়াটিয়ার নাম', value: tenant, onChangeText: setTenant }),
        h(TextInput, { style: s.input, placeholder: 'মোবাইল নম্বর', keyboardType: 'phone-pad', value: phone, onChangeText: setPhone }),
        h(TextInput, { style: s.input, placeholder: 'NID নম্বর (জাতীয় পরিচয়পত্র)', keyboardType: 'numeric', value: nid, onChangeText: setNid }),
        h(TextInput, { style: s.input, placeholder: 'বাসায় ওঠার তারিখ (DD/MM/YYYY)', value: joinDate, onChangeText: setJoinDate }),
        h(TextInput, { style: s.input, placeholder: 'অ্যাডভান্স জমা (টাকা)', keyboardType: 'numeric', value: advance, onChangeText: setAdvance }),
        h(TextInput, { style: s.input, placeholder: 'মাসিক ভাড়া (টাকা)', keyboardType: 'numeric', value: rent, onChangeText: setRent }),
        h(TextInput, { style: s.input, placeholder: 'গ্যাস বিল (টাকা)', keyboardType: 'numeric', value: gasBill, onChangeText: setGasBill }),
        h(TextInput, { style: s.input, placeholder: 'কারেন্ট বিল (টাকা)', keyboardType: 'numeric', value: currentBill, onChangeText: setCurrentBill }),
        h(TextInput, { style: s.input, placeholder: 'ময়লা বিল (টাকা)', keyboardType: 'numeric', value: moilaBill, onChangeText: setMoilaBill }),
        h(TextInput, { style: s.input, placeholder: 'অন্যান্য বিল (টাকা)', keyboardType: 'numeric', value: otherBill, onChangeText: setOtherBill }),
        h(TextInput, { style: s.input, placeholder: 'কত টাকা জমা দিয়েছে?', keyboardType: 'numeric', value: paid, onChangeText: setPaid }),
        h(TextInput, { style: s.input, placeholder: 'টাকা জমার তারিখ (DD/MM/YYYY)', value: paidDate, onChangeText: setPaidDate }),
        h(TouchableOpacity, { style: s.btn, onPress: saveFlat }, h(Text, { style: s.btnTxt }, editId ? 'আপডেট করুন' : 'সেভ করুন'))
      ),
      h(TextInput, { style: [s.input, { marginTop: 10, backgroundColor: '#FFF' }], placeholder: '🔍 ফ্ল্যাট নং বা ভাড়াটিয়ার নাম দিয়ে খুঁজুন...', value: search, onChangeText: setSearch }),
      h(View, { style: { flexDirection: 'row', gap: 6, marginBottom: 10 } },
        h(TouchableOpacity, { style: [s.rBtn, { flex: 1, backgroundColor: filter === 'all' ? '#1565C0' : '#E0E0E0' }], onPress: () => setFilter('all') }, h(Text, { style: [s.rTxt, { color: filter === 'all' ? '#FFF' : '#333' }] }, `সব (${flats.length})`)),
        h(TouchableOpacity, { style: [s.rBtn, { flex: 1, backgroundColor: filter === 'paid' ? '#2E7D32' : '#E8F5E9' }], onPress: () => setFilter('paid') }, h(Text, { style: [s.rTxt, { color: filter === 'paid' ? '#FFF' : '#2E7D32' }] }, `পরিশোধিত (${paidCount})`)),
        h(TouchableOpacity, { style: [s.rBtn, { flex: 1, backgroundColor: filter === 'due' ? '#C62828' : '#FFEBEE' }], onPress: () => setFilter('due') }, h(Text, { style: [s.rTxt, { color: filter === 'due' ? '#FFF' : '#C62828' }] }, `বকেয়া (${dueCount})`))
      ),
      filteredFlats.map((item) => {
        const total = getItemTotal(item), due = total - Number(item.paid || 0);
        return h(View, { key: item.id, style: s.fCard },
          h(View, { style: s.fTop }, h(Text, { style: s.fTitle }, `${item.flat_no} - ${item.tenant}`), h(Text, { style: [s.badge, { backgroundColor: due <= 0 ? '#C8E6C9' : '#FFCDD2', color: due <= 0 ? '#1B5E20' : '#B71C1C' }] }, due <= 0 ? 'পরিশোধিত' : `বকেয়া: ৳${due}`)),
          h(Text, { style: [s.fDet, { fontWeight: 'bold', color: '#1565C0' }] }, `মাস: ${item.billing_month || getCurrentMonth()} | ওঠার তারিখ: ${item.join_date || '-'}`),
          h(Text, { style: s.fDet }, `মোবাইল: ${item.phone} | NID: ${item.nid || 'N/A'} | অ্যাডভান্স: ৳${item.advance || 0}`),
          h(Text, { style: s.fDet }, `ভাড়া: ৳${item.rent || 0} | গ্যাস: ৳${item.gas_bill || 0} | কারেন্ট: ৳${item.current_bill || 0}`),
          h(Text, { style: s.fDet }, `ময়লা: ৳${item.moila_bill || 0} | অন্যান্য: ৳${item.other_bill || 0} | মোট: ৳${total}`),
          h(Text, { style: s.fDet }, `জমা: ৳${item.paid || 0} ${Number(item.paid) > 0 && item.paid_date ? `(তারিখ: ${item.paid_date})` : ''}`),
          h(View, { style: { flexDirection: 'row', gap: 8, marginTop: 8 } },
            h(TouchableOpacity, { style: [s.rBtn, { flex: 1 }], onPress: () => shareReceipt(item) }, h(Text, { style: s.rTxt }, 'রসিদ')),
            h(TouchableOpacity, { style: [s.rBtn, { flex: 1, backgroundColor: '#FFF3E0' }], onPress: () => startEdit(item) }, h(Text, { style: [s.rTxt, { color: '#E65100' }] }, 'এডিট')),
            h(TouchableOpacity, { style: [s.rBtn, { flex: 1, backgroundColor: '#FFEBEE' }], onPress: () => deleteFlat(item.id) }, h(Text, { style: [s.rTxt, { color: '#C62828' }] }, 'ডিলিট'))
          )
        );
      }),
      h(View, { style: s.creditBox }, h(Text, { style: s.creditSub }, 'Developed by'), h(Text, { style: s.creditName }, OWNER_NAME))
    ),
    h(PayModal, { visible: showPayModal, onClose: () => setShowPayModal(false), payNumber: PAYMENT_NUMBER, payMethod: payMethod, setPayMethod: setPayMethod, trxId: trxId, setTrxId: setTrxId, onSubmit: submitPayment })
  );
}
