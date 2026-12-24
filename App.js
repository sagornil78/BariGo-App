import React, { useState, useEffect } from 'react';
import { SafeAreaView, View, Text, TextInput, TouchableOpacity, Alert, ScrollView, Platform, Linking } from 'react-native';
import { createClient } from '@supabase/supabase-js';
import PayModal from './PayModal';
import { s } from './styles';

const APP_NAME = 'BariGo', OWNER_NAME = 'SaGor', SUPPORT_PHONE = '01611444900', PAYMENT_NUMBER = '01611444900 (bKash Send Money)';
const WA_LINK = 'https://wa.me' + SUPPORT_PHONE;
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
  const [user, setUser] = useState(null), [ownerName, setOwnerName] = useState(''), [email, setEmail] = useState(''), [password, setPassword] = useState(''), [isRegister, setIsRegister] = useState(false), [loading, setLoading] = useState(false);
  const [flats, setFlats] = useState(new Array()), [isPro, setIsPro] = useState(false), [payStatus, setPayStatus] = useState('free'), [proExpiry, setProExpiry] = useState('');
  const [filter, setFilter] = useState('all'), [selectedMonth, setSelectedMonth] = useState(getCurrentMonth()), [search, setSearch] = useState('');
  const [showProfileBox, setShowProfileBox] = useState(false), [editOwnerName, setEditOwnerName] = useState(''), [newPassword, setNewPassword] = useState('');

  const [flatNo, setFlatNo] = useState(''), [tenant, setTenant] = useState(''), [phone, setPhone] = useState(''), [nid, setNid] = useState('');
  const [joinDate, setJoinDate] = useState(getToday()), [billingMonth, setBillingMonth] = useState(getCurrentMonth());
  const [advance, setAdvance] = useState(''), [prevDue, setPrevDue] = useState(''), [rent, setRent] = useState(''), [gasBill, setGasBill] = useState(''), [currentBill, setCurrentBill] = useState('');
  const [moilaBill, setMoilaBill] = useState(''), [otherBill, setOtherBill] = useState(''), [paid, setPaid] = useState(''), [paidDate, setPaidDate] = useState(getToday());
  const [showForm, setShowForm] = useState(false), [editId, setEditId] = useState(null), [showPayModal, setShowPayModal] = useState(false), [payMethod, setPayMethod] = useState('bKash'), [trxId, setTrxId] = useState('');
  const [historyFlat, setHistoryFlat] = useState(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) setUser(session.user);
    });
  }, new Array());
  useEffect(() => { if (user) fetchData(); }, [user]);

  const calcTotal = (i) => {
    const bills = (Number(i.gas_bill) || 0) + (Number(i.current_bill) || 0) + (Number(i.moila_bill) || 0) + (Number(i.other_bill) || 0);
    return Number(i.rent || 0) + (bills > 0 ? bills : Number(i.utility || 0)) + Number(i.prev_due || 0);
  };

  const fetchData = async () => {
    let activePro = false;
    const fallbackName = user.email ? user.email.split('@').at(0) : 'বাড়ির মালিক';
    const { data: p } = await supabase.from('profiles').select('*').eq('id', user.id).single();
    if (p) {
      activePro = p.is_pro === true;
      if (activePro && p.pro_expiry) {
        const exp = new Date(p.pro_expiry);
        if (!isNaN(exp) && new Date() > exp) {
          activePro = false;
          await supabase.from('profiles').update({ is_pro: false, status: 'expired' }).eq('id', user.id);
        }
      }
      setIsPro(activePro);
      setPayStatus(activePro ? p.status : (p.status === 'pending' ? 'pending' : 'expired'));
      setProExpiry(p.pro_expiry || '');
      if (p.owner_name) setOwnerName(p.owner_name);
      else if (ownerName.trim()) await supabase.from('profiles').update({ owner_name: ownerName.trim() }).eq('id', user.id);
      else setOwnerName(fallbackName);
    } else {
      const finalName = ownerName.trim() || fallbackName;
      setOwnerName(finalName);
      await supabase.from('profiles').insert([{ id: user.id, email: user.email, owner_name: finalName, is_pro: false, status: 'free' }]);
    }

    const { data: f } = await supabase.from('flats').select('*').eq('user_id', user.id).order('created_at', { ascending: false });
    const currentM = getCurrentMonth();

    if (f && f.length > 0) {
      const hasCurrentMonth = f.some((item) => (item.billing_month || currentM) === currentM);
      if (!hasCurrentMonth) {
        const latestByFlat = {};
        f.forEach((item) => { if (!latestByFlat[item.flat_no]) latestByFlat[item.flat_no] = item; });
        const flatEntries = activePro ? Object.values(latestByFlat) : Object.values(latestByFlat).slice(-3);

        const autoEntries = flatEntries.map((item) => {
          const due = calcTotal(item) - Number(item.paid || 0);
          return {
            user_id: user.id, flat_no: item.flat_no, tenant: item.tenant, phone: item.phone || 'N/A', nid: item.nid || 'N/A',
            join_date: item.join_date || getToday(), billing_month: currentM, advance: Number(item.advance) || 0,
            prev_due: due > 0 ? due : 0, rent: Number(item.rent) || 0, gas_bill: Number(item.gas_bill) || 0,
            current_bill: 0, moila_bill: Number(item.moila_bill) || 0, other_bill: Number(item.other_bill) || 0,
            utility: (Number(item.gas_bill) || 0) + (Number(item.moila_bill) || 0) + (Number(item.other_bill) || 0),
            paid: 0, paid_date: 'বাকি'
          };
        });

        const { data: inserted } = await supabase.from('flats').insert(autoEntries).select();
        if (inserted) { setFlats([...inserted, ...f]); setSelectedMonth(currentM); }
        else { setFlats(f); }
      } else {
        setFlats(f);
      }
    } else if (f) {
      setFlats(f);
    }
  };
  const handleAuth = async () => {
    if (isRegister && !ownerName.trim()) return showMsg('নাম দিন', 'বাড়ির মালিকের নাম লিখুন');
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

  const handleForgotPassword = async () => {
    if (!email.trim()) return showMsg('ইমেইল দিন', 'আগে উপরের ঘরে আপনার অ্যাকাউন্টের ইমেইলটি লিখুন, তারপর এই বাটনে ক্লিক করুন।');
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim());
    setLoading(false);
    if (error) return showMsg('সমস্যা', error.message);
    showMsg('ইমেইল পাঠানো হয়েছে!', 'আপনার ইমেইল ইনবক্স (বা Spam ফোল্ডার) চেক করুন। সেখানে থাকা লিংকে ক্লিক করে নতুন পাসওয়ার্ড সেট করতে পারবেন।');
  };

  const openProfileSettings = () => {
    setEditOwnerName(ownerName); setNewPassword(''); setShowProfileBox(!showProfileBox);
  };

  const updateProfileAndPassword = async () => {
    if (!editOwnerName.trim()) return showMsg('নাম দিন', 'বাড়ির মালিকের নাম খালি রাখা যাবে না');
    const { error: nameErr } = await supabase.from('profiles').update({ owner_name: editOwnerName.trim() }).eq('id', user.id);
    if (nameErr) return showMsg('সমস্যা', nameErr.message);
    setOwnerName(editOwnerName.trim());

    if (newPassword.trim()) {
      if (newPassword.trim().length < 6) return showMsg('পাসওয়ার্ড ছোট', 'নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের দিন');
      const { error: passErr } = await supabase.auth.updateUser({ password: newPassword.trim() });
      if (passErr) return showMsg('পাসওয়ার্ড পরিবর্তন হয়নি', passErr.message);
      showMsg('সফল!', 'প্রোফাইল নাম এবং নতুন পাসওয়ার্ড উভয়ই আপডেট হয়েছে!');
    } else {
      showMsg('সফল!', 'প্রোফাইল নাম আপডেট হয়েছে!');
    }
    setNewPassword(''); setShowProfileBox(false);
  };

  const resetForm = () => {
    setEditId(null); setFlatNo(''); setTenant(''); setPhone(''); setNid(''); setJoinDate(getToday()); setBillingMonth(getCurrentMonth());
    setAdvance(''); setPrevDue(''); setRent(''); setGasBill(''); setCurrentBill(''); setMoilaBill(''); setOtherBill(''); setPaid(''); setPaidDate(getToday()); setShowForm(false);
  };

  const handleOpenAddForm = () => {
    if (showForm) return resetForm();
    const uniqueFlatsCount = new Set(flats.map((f) => f.flat_no)).size;
    if (!isPro && (uniqueFlatsCount >= 3 || flats.length >= 3)) return setShowPayModal(true);
    setEditId(null); setJoinDate(getToday()); setBillingMonth(selectedMonth === 'all' ? getCurrentMonth() : selectedMonth); setPaidDate(getToday()); setShowForm(true);
  };

  const startEdit = (item) => {
    setEditId(item.id); setFlatNo(item.flat_no); setTenant(item.tenant); setPhone(item.phone === 'N/A' ? '' : item.phone); setNid(item.nid || '');
    setJoinDate(item.join_date || getToday()); setBillingMonth(item.billing_month || getCurrentMonth());
    setAdvance(item.advance ? String(item.advance) : ''); setPrevDue(item.prev_due ? String(item.prev_due) : ''); setRent(item.rent ? String(item.rent) : '');
    setGasBill(item.gas_bill ? String(item.gas_bill) : ''); setCurrentBill(item.current_bill ? String(item.current_bill) : '');
    setMoilaBill(item.moila_bill ? String(item.moila_bill) : ''); setOtherBill(item.other_bill ? String(item.other_bill) : '');
    setPaid(item.paid ? String(item.paid) : ''); setPaidDate(item.paid_date || getToday()); setShowForm(true);
  };

  const saveFlat = async () => {
    if (!flatNo || !tenant || !rent) return showMsg('তথ্য অসম্পূর্ণ', 'ফ্ল্যাট নং, ভাড়াটিয়ার নাম এবং মাসিক ভাড়া দিন');
    const g = Number(gasBill) || 0, c = Number(currentBill) || 0, m = Number(moilaBill) || 0, o = Number(otherBill) || 0, paidAmt = Number(paid) || 0;
    const itemData = {
      user_id: user.id, flat_no: flatNo, tenant, phone: phone || 'N/A', nid: nid || 'N/A',
      join_date: joinDate.trim() || getToday(), billing_month: billingMonth.trim() || getCurrentMonth(),
      advance: Number(advance) || 0, prev_due: Number(prevDue) || 0, rent: Number(rent) || 0, gas_bill: g, current_bill: c, moila_bill: m, other_bill: o,
      utility: g + c + m + o, paid: paidAmt, paid_date: paidAmt > 0 ? (paidDate.trim() || getToday()) : 'বাকি'
    };
    if (editId) {
      const { data, error } = await supabase.from('flats').update(itemData).eq('id', editId).select();
      if (error) return showMsg('আপডেট হয়নি', error.message);
      if (data && data.length > 0) setFlats(flats.map((f) => (f.id === editId ? data.at(0) : f)));
      showMsg('সফল', 'তথ্য আপডেট হয়েছে!');
    } else {
      const { data, error } = await supabase.from('flats').insert([itemData]).select();
      if (error) return showMsg('সেভ হয়নি', error.message);
      if (data && data.length > 0) setFlats([data.at(0), ...flats]);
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
    setPayStatus('pending'); setShowPayModal(false); showMsg('ধন্যবাদ!', `পেমেন্ট তথ্য জমা হয়েছে। যাচাই করে শীঘ্রই Pro চালু করা হবে। যেকোনো প্রয়োজনে হোয়াটসঅ্যাপে যোগাযোগ করুন @sagornil (${SUPPORT_PHONE})`);
  };
  const shareReceipt = async (item) => {
    const total = calcTotal(item), due = total - Number(item.paid || 0);
    if (Platform.OS === 'web') {
      const canvas = document.createElement('canvas');
      canvas.width = 600;
      canvas.height = 760;
      const ctx = canvas.getContext('2d');

      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, 600, 760);
      ctx.fillStyle = '#0D47A1';
      ctx.fillRect(0, 0, 600, 115);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 28px sans-serif';
      ctx.fillText(`🏠 ${APP_NAME} - ভাড়ার রসিদ`, 30, 52);
      ctx.font = '18px sans-serif';
      ctx.fillText(`মাস: ${item.billing_month || getCurrentMonth()} | মালিক: ${ownerName}`, 30, 88);

      ctx.fillStyle = '#222222';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText(`ফ্ল্যাট নং: ${item.flat_no}   |   ভাড়াটিয়া: ${item.tenant}`, 30, 155);
      ctx.font = '17px sans-serif';
      ctx.fillStyle = '#555555';
      ctx.fillText(`মোবাইল: ${item.phone}  |  NID: ${item.nid || 'N/A'}`, 30, 188);
      ctx.fillText(`বাসায় ওঠার তারিখ: ${item.join_date || '-'}  |  অ্যাডভান্স: ৳${item.advance || 0}`, 30, 218);

      ctx.strokeStyle = '#DDDDDD';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(30, 240); ctx.lineTo(570, 240); ctx.stroke();

      const rows = [
        ['আগের মাসের বকেয়া', `৳${item.prev_due || 0}`],
        ['মাসিক ভাড়া', `৳${item.rent || 0}`],
        ['গ্যাস বিল', `৳${item.gas_bill || 0}`],
        ['কারেন্ট বিল', `৳${item.current_bill || 0}`],
        ['ময়লা বিল', `৳${item.moila_bill || 0}`],
        ['অন্যান্য বিল', `৳${item.other_bill || 0}`]
      ];
      let y = 280;
      ctx.font = '19px sans-serif';
      rows.forEach(([label, val]) => {
        ctx.fillStyle = '#333333';
        ctx.fillText(label, 35, y);
        ctx.fillText(val, 460, y);
        y += 40;
      });

      ctx.beginPath(); ctx.moveTo(30, y - 15); ctx.lineTo(570, y - 15); ctx.stroke();

      ctx.font = 'bold 22px sans-serif';
      ctx.fillStyle = '#0D47A1';
      ctx.fillText('সর্বমোট বিল:', 35, y + 25);
      ctx.fillText(`৳${total}`, 460, y + 25);

      ctx.fillStyle = '#2E7D32';
      ctx.fillText(`জমা (${item.paid_date || '-'}):`, 35, y + 68);
      ctx.fillText(`৳${item.paid || 0}`, 460, y + 68);

      ctx.fillStyle = due > 0 ? '#C62828' : '#1B5E20';
      ctx.fillText(due > 0 ? 'বর্তমান বকেয়া:' : 'অবস্থা:', 35, y + 112);
      ctx.fillText(due > 0 ? `৳${due}` : 'পরিশোধিত', 460, y + 112);

      ctx.fillStyle = '#F5F5F5';
      ctx.fillRect(0, 700, 600, 60);
      ctx.fillStyle = '#777777';
      ctx.font = '15px sans-serif';
      ctx.fillText(`Generated by ${APP_NAME}  •  Developed by ${OWNER_NAME}`, 30, 736);

      const fileName = `Receipt_${item.flat_no}_${item.tenant}.jpg`;
      const link = document.createElement('a');
      link.download = fileName;
      link.href = canvas.toDataURL('image/jpeg', 0.95);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showMsg('ডাউনলোড সফল!', 'রসিদ JPG ছবিটি আপনার ফোনের গ্যালারি/ডাউনলোড ফোল্ডারে সেভ হয়েছে। এখন WhatsApp-এ পাঠাতে পারবেন।');
    }
  };

  const selectedFlatHistory = historyFlat ? flats.filter((f) => f.flat_no === historyFlat.flat_no) : new Array();
  const historyTotalBill = selectedFlatHistory.reduce((sum, i) => sum + calcTotal(i), 0);
  const historyTotalPaid = selectedFlatHistory.reduce((sum, i) => sum + Number(i.paid || 0), 0);
  const historyTotalDue = historyTotalBill - historyTotalPaid;

  const allMonths = Array.from(new Set([getCurrentMonth(), ...flats.map((f) => f.billing_month || getCurrentMonth()), 'all']));
  const monthFlats = selectedMonth === 'all' ? flats : flats.filter((f) => (f.billing_month || getCurrentMonth()) === selectedMonth);

  const allowedIds = new Set([...monthFlats].reverse().slice(0, 3).map((item) => item.id));
  const isItemLocked = (item) => !isPro && !allowedIds.has(item.id);
  const unlockedMonthFlats = monthFlats.filter((item) => !isItemLocked(item));

  const totalRent = unlockedMonthFlats.reduce((sum, i) => sum + calcTotal(i), 0);
  const totalCollected = unlockedMonthFlats.reduce((sum, i) => sum + Number(i.paid || 0), 0);
  const totalDue = totalRent - totalCollected;
  const totalAdvance = unlockedMonthFlats.reduce((sum, i) => sum + Number(i.advance || 0), 0);
  const paidCount = unlockedMonthFlats.filter((i) => calcTotal(i) - Number(i.paid || 0) <= 0).length;
  const dueCount = unlockedMonthFlats.length - paidCount;
  const uniqueFlatsCount = new Set(flats.map((f) => f.flat_no)).size;

  const filteredFlats = monthFlats.filter((item) => {
    const due = calcTotal(item) - Number(item.paid || 0);
    if (filter === 'paid' && due > 0) return false;
    if (filter === 'due' && due <= 0) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (item.flat_no || '').toLowerCase().includes(q) || (item.tenant || '').toLowerCase().includes(q) || (item.phone || '').includes(q);
    }
    return true;
  });

  const renderSupportFooter = () => h(View, { style: s.creditBox },
    h(Text, { style: s.creditSub }, 'Developed by'),
    h(Text, { style: s.creditName }, OWNER_NAME),
    h(View, { style: { marginTop: 10, backgroundColor: '#F1F8E9', padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#C5E1A5', alignItems: 'center' } },
      h(Text, { style: { fontSize: 13, color: '#2E7D32', fontWeight: 'bold', marginBottom: 6 } }, 'যেকোনো প্রয়োজনে হোয়াটসঅ্যাপে যোগাযোগ করুন'),
      h(TouchableOpacity, { onPress: () => Linking.openURL(WA_LINK), style: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#25D366', paddingVertical: 7, paddingHorizontal: 16, borderRadius: 20, marginBottom: 6 } },
        h(View, { style: { width: 22, height: 22, borderRadius: 11, backgroundColor: '#FFF', justifyContent: 'center', alignItems: 'center', marginRight: 7 } },
          h(Text, { style: { fontSize: 13 } }, '💬')
        ),
        h(Text, { style: { color: '#FFF', fontWeight: 'bold', fontSize: 14 } }, 'WhatsApp: @sagornil')
      ),
      h(Text, { style: { fontSize: 16, fontWeight: 'bold', color: '#1B5E20' } }, SUPPORT_PHONE)
    )
  );

  if (!user) {
    return h(SafeAreaView, { style: s.authBox },
      h(Text, { style: s.logo }, `🏠 ${APP_NAME}`), h(Text, { style: s.sub }, 'সব বাড়ির মালিকদের সহজ হিসাব খাতা'),
      h(View, { style: s.card },
        h(Text, { style: s.title }, isRegister ? 'নতুন অ্যাকাউন্ট খুলুন' : 'লগইন করুন'),
        isRegister && h(TextInput, { style: s.input, placeholder: 'বাড়ির মালিকের নাম লিখুন', value: ownerName, onChangeText: setOwnerName }),
        h(TextInput, { style: s.input, placeholder: 'ইমেইল দিন', value: email, onChangeText: setEmail, autoCapitalize: 'none' }),
        h(TextInput, { style: s.input, placeholder: 'পাসওয়ার্ড দিন (কমপক্ষে ৬ অক্ষর)', value: password, onChangeText: setPassword, secureTextEntry: true }),
        h(TouchableOpacity, { style: s.btn, onPress: handleAuth, disabled: loading }, h(Text, { style: s.btnTxt }, loading ? 'অপেক্ষা করুন...' : isRegister ? 'সাইন আপ করুন' : 'প্রবেশ করুন')),
        h(TouchableOpacity, { onPress: () => setIsRegister(!isRegister) }, h(Text, { style: s.link }, isRegister ? 'আগে থেকেই অ্যাকাউন্ট আছে? লগইন করুন' : 'নতুন ব্যবহারকারী? ফ্রি অ্যাকাউন্ট খুলুন')),
        !isRegister && h(TouchableOpacity, { onPress: handleForgotPassword, style: { marginTop: 8 } },
          h(Text, { style: { textAlign: 'center', color: '#C62828', fontSize: 13, fontWeight: 'bold' } }, 'পাসওয়ার্ড ভুলে গেছেন? রিসেট করুন')
        )
      ),
      renderSupportFooter()
    );
  }

  return h(SafeAreaView, { style: s.container },
    h(View, { style: s.header },
      h(View, null,
        h(Text, { style: s.hTitle }, `🏠 ${APP_NAME} ${isPro ? 'PRO' : ''}`),
        h(Text, { style: s.hSub }, isPro ? (proExpiry ? `মেয়াদ: ${proExpiry}` : 'আনলিমিটেড প্ল্যান সক্রিয়') : `ফ্রি প্ল্যান (${Math.min(uniqueFlatsCount, 3)}/3টি ফ্ল্যাট সক্রিয়)`)
      ),
      h(View, { style: { flexDirection: 'row', alignItems: 'center', gap: 6 } },
        h(TouchableOpacity, { onPress: openProfileSettings, style: [s.outBtn, { backgroundColor: '#E3F2FD' }] },
          h(Text, { style: [s.outTxt, { color: '#0D47A1' }] }, `👤 ${ownerName} ⚙️`)
        ),
        h(TouchableOpacity, { onPress: async () => { await supabase.auth.signOut(); setUser(null); setOwnerName(''); setShowProfileBox(false); }, style: s.outBtn },
          h(Text, { style: s.outTxt }, 'লগআউট')
        )
      )
    ),
    h(ScrollView, { contentContainerStyle: s.pad },
      showProfileBox && h(View, { style: [s.card, { borderWidth: 1, borderColor: '#1565C0', marginBottom: 10 }] },
        h(Text, { style: s.title }, '👤 প্রোফাইল ও পাসওয়ার্ড পরিবর্তন'),
        h(Text, { style: { fontSize: 12, color: '#555', marginBottom: 6 } }, `ইমেইল: ${user.email}`),
        h(TextInput, { style: s.input, placeholder: 'বাড়ির মালিকের নতুন নাম', value: editOwnerName, onChangeText: setEditOwnerName }),
        h(TextInput, { style: s.input, placeholder: 'নতুন পাসওয়ার্ড দিন (পরিবর্তন না করলে খালি রাখুন)', value: newPassword, onChangeText: setNewPassword, secureTextEntry: true }),
        h(View, { style: { flexDirection: 'row', gap: 8 } },
          h(TouchableOpacity, { style: [s.btn, { flex: 1 }], onPress: updateProfileAndPassword }, h(Text, { style: s.btnTxt }, 'আপডেট করুন')),
          h(TouchableOpacity, { style: [s.btn, { flex: 1, backgroundColor: '#757575' }], onPress: () => setShowProfileBox(false) }, h(Text, { style: s.btnTxt }, 'বন্ধ করুন'))
        )
      ),
                 !isPro && h(TouchableOpacity, { style: s.proBanner, onPress: () => setShowPayModal(true) },
        h(Text, { style: s.proBannerTxt }, payStatus === 'pending' ? 'আপনার 99 টাকা পেমেন্ট যাচাই চলছে... (@sagornil / ' + SUPPORT_PHONE + ')' : (monthFlats.length > 3 ? '⚠️ আপনার ' + (monthFlats.length - 3) + 'টি ফ্ল্যাটের তথ্য লক আছে! আনলক করতে Pro নিন (৯৯ টাকা/মাস)' : 'আনলিমিটেড ফ্ল্যাট যোগ করতে Pro নিন (মাত্র 99 টাকা/মাস)'))
      ),
      !isPro && h(TouchableOpacity, { style: s.proBanner, onPress: () => setShowPayModal(true) },
        h(Text, { style: s.proBannerTxt }, payStatus === 'pending' ? 'আপনার 99 টাকা পেমেন্ট যাচাই চলছে... (@sagornil / ' + SUPPORT_PHONE + ')' : (monthFlats.length > 3 ? '⚠️ আপনার ' + (monthFlats.length - 3) + 'টি ফ্ল্যাটের তথ্য লক আছে! আনলক করতে Pro নিন (৯৯ টাকা/মাস)' : 'আনলিমিটেড ফ্ল্যাট যোগ করতে Pro নিন (মাত্র 99 টাকা/মাস)'))
        ),
           h(ScrollView, { horizontal: true, showsHorizontalScrollIndicator: false, style: { marginBottom: 8 } },
        allMonths.map((m) => h(TouchableOpacity, {
          key: m,
          style: [s.rBtn, { marginRight: 6, paddingHorizontal: 12, backgroundColor: selectedMonth === m ? '#0D47A1' : '#E3F2FD' }],
          onPress: () => setSelectedMonth(m)
        }, h(Text, { style: [s.rTxt, { color: selectedMonth === m ? '#FFF' : '#0D47A1' }] }, m === 'all' ? '📅 সকল মাস' : '📅 ' + m)))
      ),
      h(View, { style: s.row },
        h(View, { style: [s.stat, { backgroundColor: '#E3F2FD' }] }, h(Text, { style: s.sLbl }, 'মোট বিল'), h(Text, { style: s.sVal }, '৳' + totalRent)),
        h(View, { style: [s.stat, { backgroundColor: '#E8F5E9' }] }, h(Text, { style: s.sLbl }, 'আদায়'), h(Text, { style: [s.sVal, { color: '#2E7D32' }] }, '৳' + totalCollected)),
        h(View, { style: [s.stat, { backgroundColor: '#FFEBEE' }] }, h(Text, { style: s.sLbl }, 'বকেয়া'), h(Text, { style: [s.sVal, { color: '#C62828' }] }, '৳' + (totalDue > 0 ? totalDue : 0)))
      ),
      h(View, { style: [s.row, { marginTop: 8 }] },
        h(View, { style: [s.stat, { backgroundColor: '#F3E5F5' }] }, h(Text, { style: s.sLbl }, 'মোট অ্যাডভান্স'), h(Text, { style: [s.sVal, { color: '#6A1B9A' }] }, '৳' + totalAdvance)),
        h(View, { style: [s.stat, { backgroundColor: '#E0F2F1' }] }, h(Text, { style: s.sLbl }, 'পরিশোধিত'), h(Text, { style: [s.sVal, { color: '#00695C' }] }, paidCount + 'টি')),
        h(View, { style: [s.stat, { backgroundColor: '#FFF3E0' }] }, h(Text, { style: s.sLbl }, 'বকেয়া ফ্ল্যাট'), h(Text, { style: [s.sVal, { color: '#E65100' }] }, dueCount + 'টি'))
      ),
      h(TouchableOpacity, { style: s.addBtn, onPress: handleOpenAddForm }, h(Text, { style: s.btnTxt }, showForm ? 'ফর্ম বন্ধ করুন' : '+ নতুন ফ্ল্যাট / ভাড়াটিয়া যোগ করুন')),
      showForm && h(View, { style: s.card },
        h(Text, { style: s.title }, editId ? 'ফ্ল্যাটের তথ্য এডিট করুন' : 'নতুন ফ্ল্যাটের তথ্য দিন'),
        h(TextInput, { style: s.input, placeholder: 'কোন মাসের ভাড়া (যেমন: January 2027)', value: billingMonth, onChangeText: setBillingMonth }),
        h(TextInput, { style: s.input, placeholder: 'ফ্ল্যাট নং (যেমন: 3-A)', value: flatNo, onChangeText: setFlatNo }),
        h(TextInput, { style: s.input, placeholder: 'ভাড়াটিয়ার নাম', value: tenant, onChangeText: setTenant }),
        h(TextInput, { style: s.input, placeholder: 'মোবাইল নম্বর', keyboardType: 'phone-pad', value: phone, onChangeText: setPhone }),
        h(TextInput, { style: s.input, placeholder: 'NID নম্বর (জাতীয় পরিচয়পত্র)', keyboardType: 'numeric', value: nid, onChangeText: setNid }),
        h(TextInput, { style: s.input, placeholder: 'বাসায় ওঠার তারিখ (DD/MM/YYYY)', value: joinDate, onChangeText: setJoinDate }),
        h(TextInput, { style: s.input, placeholder: 'অ্যাডভান্স জমা (টাকা)', keyboardType: 'numeric', value: advance, onChangeText: setAdvance }),
        h(TextInput, { style: s.input, placeholder: 'আগের মাসের বকেয়া (যদি থাকে)', keyboardType: 'numeric', value: prevDue, onChangeText: setPrevDue }),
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
        h(TouchableOpacity, { style: [s.rBtn, { flex: 1, backgroundColor: filter === 'all' ? '#1565C0' : '#E0E0E0' }], onPress: () => setFilter('all') }, h(Text, { style: [s.rTxt, { color: filter === 'all' ? '#FFF' : '#333' }] }, 'সব (' + unlockedMonthFlats.length + ')')),
        h(TouchableOpacity, { style: [s.rBtn, { flex: 1, backgroundColor: filter === 'paid' ? '#2E7D32' : '#E8F5E9' }], onPress: () => setFilter('paid') }, h(Text, { style: [s.rTxt, { color: filter === 'paid' ? '#FFF' : '#2E7D32' }] }, 'পরিশোধিত (' + paidCount + ')')),
        h(TouchableOpacity, { style: [s.rBtn, { flex: 1, backgroundColor: filter === 'due' ? '#C62828' : '#FFEBEE' }], onPress: () => setFilter('due') }, h(Text, { style: [s.rTxt, { color: filter === 'due' ? '#FFF' : '#C62828' }] }, 'বকেয়া (' + dueCount + ')'))
      ),
      filteredFlats.map((item) => {
        const locked = isItemLocked(item);
        if (locked) {
          return h(View, { key: item.id, style: [s.fCard, { backgroundColor: '#F5F5F5', borderColor: '#BDBDBD', borderWidth: 1 }] },
            h(View, { style: s.fTop },
              h(Text, { style: [s.fTitle, { color: '#616161' }] }, '🔒 ফ্ল্যাট: ' + item.flat_no + ' - [তথ্য লক করা]'),
              h(Text, { style: [s.badge, { backgroundColor: '#FFE082', color: '#E65100' }] }, 'PRO প্রয়োজন')
            ),
            h(Text, { style: [s.fDet, { color: '#757575', marginTop: 4 }] }, 'ফ্রি প্ল্যানে সর্বোচ্চ ৩টি ফ্ল্যাটের তথ্য দেখা যায়। আপনার Pro প্ল্যানের মেয়াদ শেষ হওয়ায় এই ফ্ল্যাটের ভাড়াটিয়ার তথ্য ও হিসাব লক হয়ে আছে।'),
            h(TouchableOpacity, { style: [s.btn, { marginTop: 10, backgroundColor: '#E65100', paddingVertical: 8 }], onPress: () => setShowPayModal(true) },
              h(Text, { style: s.btnTxt }, '🔓 আনলক করতে Pro প্ল্যান নিন (৯৯ টাকা/মাস)')
            )
          );
        }

        const total = calcTotal(item), due = total - Number(item.paid || 0);
        return h(View, { key: item.id, style: s.fCard },
          h(View, { style: s.fTop }, h(Text, { style: s.fTitle }, item.flat_no + ' - ' + item.tenant), h(Text, { style: [s.badge, { backgroundColor: due <= 0 ? '#C8E6C9' : '#FFCDD2', color: due <= 0 ? '#1B5E20' : '#B71C1C' }] }, due <= 0 ? 'পরিশোধিত' : 'বকেয়া: ৳' + due)),
          h(Text, { style: [s.fDet, { fontWeight: 'bold', color: '#1565C0' }] }, 'মাস: ' + (item.billing_month || getCurrentMonth()) + ' | ওঠার তারিখ: ' + (item.join_date || '-')),
          h(Text, { style: s.fDet }, 'মোবাইল: ' + item.phone + ' | NID: ' + (item.nid || 'N/A') + ' | অ্যাডভান্স: ৳' + (item.advance || 0)),
          Number(item.prev_due) > 0 && h(Text, { style: [s.fDet, { color: '#C62828', fontWeight: 'bold' }] }, '⚠️ আগের মাসের বকেয়া যুক্ত: ৳' + item.prev_due),
          h(Text, { style: s.fDet }, 'ভাড়া: ৳' + (item.rent || 0) + ' | গ্যাস: ৳' + (item.gas_bill || 0) + ' | কারেন্ট: ৳' + (item.current_bill || 0)),
          h(Text, { style: s.fDet }, 'ময়লা: ৳' + (item.moila_bill || 0) + ' | অন্যান্য: ৳' + (item.other_bill || 0) + ' | মোট: ৳' + total),
          h(Text, { style: s.fDet }, 'জমা: ৳' + (item.paid || 0) + (Number(item.paid) > 0 && item.paid_date ? ' (তারিখ: ' + item.paid_date + ')' : '')),
          h(View, { style: { flexDirection: 'row', gap: 6, marginTop: 8 } },
            h(TouchableOpacity, { style: [s.rBtn, { flex: 1, backgroundColor: '#E3F2FD' }], onPress: () => setHistoryFlat(item) }, h(Text, { style: [s.rTxt, { color: '#0D47A1' }] }, 'হিস্ট্রি')),
            h(TouchableOpacity, { style: [s.rBtn, { flex: 1 }], onPress: () => shareReceipt(item) }, h(Text, { style: s.rTxt }, 'রসিদ')),
            h(TouchableOpacity, { style: [s.rBtn, { flex: 1, backgroundColor: '#FFF3E0' }], onPress: () => startEdit(item) }, h(Text, { style: [s.rTxt, { color: '#E65100' }] }, 'এডিট')),
            h(TouchableOpacity, { style: [s.rBtn, { flex: 1, backgroundColor: '#FFEBEE' }], onPress: () => deleteFlat(item.id) }, h(Text, { style: [s.rTxt, { color: '#C62828' }] }, 'ডিলিট'))
          )
        );
      }),
      renderSupportFooter()
    ),
    historyFlat && h(View, { style: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', padding: 15, zIndex: 999 } },
      h(View, { style: [s.card, { maxHeight: '85%', padding: 15 }] },
        h(Text, { style: [s.title, { color: '#0D47A1', marginBottom: 4 }] }, '📜 ফ্ল্যাট: ' + historyFlat.flat_no + ' - সম্পূর্ণ ইতিহাস'),
        h(Text, { style: { fontSize: 13, color: '#444', marginBottom: 4 } }, 'ভাড়াটিয়া: ' + historyFlat.tenant + ' | মোবাইল: ' + historyFlat.phone),
        h(Text, { style: { fontSize: 13, color: '#444', marginBottom: 10 } }, 'বাসায় ওঠার তারিখ: ' + (historyFlat.join_date || '-') + ' | অ্যাডভান্স: ৳' + (historyFlat.advance || 0)),
        h(View, { style: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#F5F5F5', padding: 8, borderRadius: 6, marginBottom: 10 } },
          h(Text, { style: { fontSize: 12, fontWeight: 'bold' } }, 'মোট বিল: ৳' + historyTotalBill),
          h(Text, { style: { fontSize: 12, fontWeight: 'bold', color: '#2E7D32' } }, 'মোট জমা: ৳' + historyTotalPaid),
          h(Text, { style: { fontSize: 12, fontWeight: 'bold', color: '#C62828' } }, 'বকেয়া: ৳' + (historyTotalDue > 0 ? historyTotalDue : 0))
        ),
        h(ScrollView, { style: { marginBottom: 10 } },
          selectedFlatHistory.map((hItem) => {
                        const mTotal = calcTotal(hItem);
            const mDue = mTotal - Number(hItem.paid || 0);
            return h(View, { key: hItem.id, style: { borderBottomWidth: 1, borderColor: '#EEE', paddingVertical: 8 } },
              h(View, { style: { flexDirection: 'row', justifyContent: 'space-between' } },
                h(Text, { style: { fontWeight: 'bold', color: '#1565C0' } }, '📅 ' + (hItem.billing_month || 'N/A')),
                h(Text, { style: { fontWeight: 'bold', color: mDue <= 0 ? '#2E7D32' : '#C62828' } }, mDue <= 0 ? 'পরিশোধিত' : 'বকেয়া: ৳' + mDue)
              ),
              h(Text, { style: { fontSize: 12, color: '#555', marginTop: 2 } }, 'ভাড়া: ৳' + (hItem.rent || 0) + ' | গ্যাস: ৳' + (hItem.gas_bill || 0) + ' | কারেন্ট: ৳' + (hItem.current_bill || 0) + ' | অন্যান্য: ৳' + ((Number(hItem.moila_bill) || 0) + (Number(hItem.other_bill) || 0))),
              h(Text, { style: { fontSize: 13, color: '#222', marginTop: 2 } }, 'মোট: ৳' + mTotal + ' | জমা: ৳' + (hItem.paid || 0) + ' (তারিখ: ' + (hItem.paid_date || 'বাকি') + ')')
            );
          })
        ),
        h(TouchableOpacity, { style: [s.btn, { backgroundColor: '#C62828' }], onPress: () => setHistoryFlat(null) },
          h(Text, { style: s.btnTxt }, 'বন্ধ করুন')
        )
      )
    ),
    h(PayModal, { visible: showPayModal, onClose: () => setShowPayModal(false), payNumber: PAYMENT_NUMBER, payMethod: payMethod, setPayMethod: setPayMethod, trxId: trxId, setTrxId: setTrxId, onSubmit: submitPayment })
  );
}
