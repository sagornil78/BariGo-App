import React, { useState, useEffect } from 'react';
import { SafeAreaView, View, Text, TextInput, TouchableOpacity, Alert, ScrollView, Platform, Linking } from 'react-native';
import { createClient } from '@supabase/supabase-js';
import PayModal from './PayModal';
import * as stylesModule from './styles';

const s = stylesModule.s || stylesModule.default;
const OWNER_NAME = 'SaGor', SUPPORT_PHONE = '01611444900', PAYMENT_NUMBER = '01611444900 (bKash Send Money)';
const WA_LINK = 'https://wa.me' + SUPPORT_PHONE;
const SUPABASE_URL = 'https://' + ['wmyrqlnoevdjigoevmey', 'supabase', 'co'].join('.');
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndteXJxbG5vZXZkamlnb2V2bWV5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc5OTk5NzAsImV4cCI6MjExMzU3NTk3MH0.lfAJVEfXII2RcPG_js0__8HxbvJoViuKixY0Mk1M6Kc';
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const h = React.createElement;
const showMsg = (t, m) => (Platform.OS === 'web' ? window.alert(t + ': ' + m) : Alert.alert(t, m));

const TR = {
  bn: {
    appName: 'BariWala',
    tagline: 'সব বাড়ির মালিকদের সহজ ও স্মার্ট হিসাব খাতা',
    switchLang: '🌐 EN',
    loginTitle: 'লগইন করুন',
    regTitle: 'নতুন অ্যাকাউন্ট খুলুন',
    ownerPlaceholder: 'বাড়ির মালিকের নাম লিখুন',
    emailPlaceholder: 'ইমেইল দিন',
    passPlaceholder: 'পাসওয়ার্ড দিন (কমপক্ষে ৬ অক্ষর)',
    wait: 'অপেক্ষা করুন...',
    signupBtn: 'সাইন আপ করুন',
    loginBtn: 'প্রবেশ করুন',
    haveAcc: 'আগে থেকেই অ্যাকাউন্ট আছে? লগইন করুন',
    noAcc: 'নতুন ব্যবহারকারী? ফ্রি অ্যাকাউন্ট খুলুন',
    forgotPass: 'পাসওয়ার্ড ভুলে গেছেন? রিসেট করুন',
    unlimitedActive: 'আনলিমিটেড প্ল্যান সক্রিয়',
    expiry: 'মেয়াদ',
    freePlan: 'ফ্রি প্ল্যান',
    flatsActive: 'টি ফ্ল্যাট সক্রিয়',
    logout: 'লগআউট',
    profileTitle: '👤 প্রোফাইল ও পাসওয়ার্ড পরিবর্তন',
    emailLbl: 'ইমেইল',
    newOwnerPlaceholder: 'বাড়ির মালিকের নতুন নাম',
    newPassPlaceholder: 'নতুন পাসওয়ার্ড দিন (পরিবর্তন না করলে খালি রাখুন)',
    updateBtn: 'আপডেট করুন',
    closeBtn: 'বন্ধ করুন',
    pendingMsg: 'আপনার ৯৯ টাকা পেমেন্ট যাচাই চলছে... (@sagornil / ' + SUPPORT_PHONE + ')',
    lockedBannerPrefix: '⚠️ আপনার ',
    lockedBannerSuffix: 'টি ফ্ল্যাটের তথ্য লক আছে! আনলক করতে Pro নিন (৯৯ টাকা/মাস)',
    upgradeBanner: 'আনলিমিটেড ফ্ল্যাট যোগ করতে Pro নিন (মাত্র ৯৯ টাকা/মাস)',
    allMonths: '📅 সকল মাস',
    totalDueLbl: 'মোট বকেয়া (Due)',
    totalPaidLbl: 'মোট পরিশোধিত (Paid)',
    totalBillLbl: 'মোট বিল',
    totalAdvLbl: 'মোট অ্যাডভান্স',
    unitTi: 'টি',
    closeForm: 'ফর্ম বন্ধ করুন',
    openForm: '+ নতুন ফ্ল্যাট / ভাড়াটিয়া যোগ করুন',
    editFormTitle: 'ফ্ল্যাটের তথ্য এডিট করুন',
    addFormTitle: 'নতুন ফ্ল্যাটের তথ্য দিন',
    pMonth: 'কোন মাসের ভাড়া (যেমন: January 2027)',
    pFlat: 'ফ্ল্যাট নং (যেমন: 3-A)',
    pTenant: 'ভাড়াটিয়ার নাম',
    pPhone: 'মোবাইল নম্বর',
    pNid: 'NID নম্বর (জাতীয় পরিচয়পত্র)',
    pJoin: 'বাসায় ওঠার তারিখ (DD/MM/YYYY)',
    pAdv: 'অ্যাডভান্স জমা (টাকা)',
    pPrevDue: 'আগের মাসের বকেয়া (যদি থাকে)',
    pRent: 'মাসিক ভাড়া (টাকা)',
    pGas: 'গ্যাস বিল (টাকা)',
    pCurrent: 'কারেন্ট বিল (টাকা)',
    pMoila: 'ময়লা বিল (টাকা)',
    pOther: 'অন্যান্য বিল (টাকা)',
    pPaid: 'কত টাকা জমা দিয়েছে?',
    pPaidDate: 'টাকা জমার তারিখ (DD/MM/YYYY)',
    saveBtn: 'সেভ করুন',
    searchPlaceholder: '🔍 ফ্ল্যাট নং বা ভাড়াটিয়ার নাম দিয়ে খুঁজুন...',
    filterAll: 'সব',
    filterPaid: 'পরিশোধিত',
    filterDue: 'বকেয়া',
    lockedTitle: '🔒 ফ্ল্যাট: ',
    lockedTag: ' - [তথ্য লক করা]',
    proReq: 'PRO প্রয়োজন',
    lockedDesc: 'ফ্রি প্ল্যানে সর্বোচ্চ ৩টি ফ্ল্যাটের তথ্য দেখা যায়। আপনার Pro প্ল্যানের মেয়াদ শেষ হওয়ায় এই ফ্ল্যাটের তথ্য লক হয়ে আছে।',
    unlockBtn: '🔓 আনলক করতে Pro প্ল্যান নিন (৯৯ টাকা/মাস)',
    statusPaid: 'পরিশোধিত: ৳',
    statusDue: 'বকেয়া: ৳',
    monthLbl: 'মাস',
    joinLbl: 'ওঠার তারিখ',
    mobileLbl: 'মোবাইল',
    advLbl: 'অ্যাডভান্স',
    prevDueWarn: '⚠️ আগের মাসের বকেয়া: ৳',
    rentLbl: 'ভাড়া',
    gasLbl: 'গ্যাস',
    currLbl: 'কারেন্ট',
    moilaLbl: 'ময়লা',
    otherLbl: 'অন্যান্য',
    totalLbl: 'মোট',
    paidLbl: 'জমা',
    dateLbl: 'তারিখ',
    detailsBtn: '📋 Details (বিস্তারিত)',
    receiptBtn: '🧾 রসিদ (Receipt)',
    editBtn: '✏️ এডিট',
    deleteBtn: '🗑️ ডিলিট',
    historyTitle: '📜 ফ্ল্যাট ও ভাড়াটিয়ার বিস্তারিত ইতিহাস',
    tenantLbl: 'ভাড়াটিয়া',
    supportText: 'যেকোনো প্রয়োজনে হোয়াটসঅ্যাপে যোগাযোগ করুন',
    dueStatus: 'বাকি'
  },
  en: {
    appName: 'BariWala',
    tagline: 'Easy & Smart Property & Rent Manager',
    switchLang: '🌐 বাংলা',
    loginTitle: 'Login to Account',
    regTitle: 'Create New Account',
    ownerPlaceholder: 'Enter Owner Name',
    emailPlaceholder: 'Enter Email Address',
    passPlaceholder: 'Enter Password (min 6 chars)',
    wait: 'Please wait...',
    signupBtn: 'Sign Up',
    loginBtn: 'Login',
    haveAcc: 'Already have an account? Login',
    noAcc: 'New user? Create a free account',
    forgotPass: 'Forgot Password? Reset Now',
    unlimitedActive: 'Unlimited Plan Active',
    expiry: 'Expires',
    freePlan: 'Free Plan',
    flatsActive: ' Flats Active',
    logout: 'Logout',
    profileTitle: '👤 Profile & Password Settings',
    emailLbl: 'Email',
    newOwnerPlaceholder: 'New Owner Name',
    newPassPlaceholder: 'New Password (leave blank to keep unchanged)',
    updateBtn: 'Update Profile',
    closeBtn: 'Close',
    pendingMsg: 'Your 99 BDT payment is under review... (@sagornil / ' + SUPPORT_PHONE + ')',
    lockedBannerPrefix: '⚠️ ',
    lockedBannerSuffix: ' flat(s) are locked! Upgrade to Pro (99 BDT/mo) to unlock',
    upgradeBanner: 'Upgrade to Pro for Unlimited Flats (Only 99 BDT/mo)',
    allMonths: '📅 All Months',
    totalDueLbl: 'Total Due (বকেয়া)',
    totalPaidLbl: 'Total Paid (পরিশোধিত)',
    totalBillLbl: 'Total Bill',
    totalAdvLbl: 'Total Advance',
    unitTi: '',
    closeForm: 'Close Form',
    openForm: '+ Add New Flat / Tenant',
    editFormTitle: 'Edit Flat Information',
    addFormTitle: 'Add New Flat Information',
    pMonth: 'Billing Month (e.g., January 2027)',
    pFlat: 'Flat No (e.g., 3-A)',
    pTenant: 'Tenant Name',
    pPhone: 'Mobile Number',
    pNid: 'NID Number',
    pJoin: 'Joining Date (DD/MM/YYYY)',
    pAdv: 'Advance Deposit (BDT)',
    pPrevDue: 'Previous Due (if any)',
    pRent: 'Monthly Rent (BDT)',
    pGas: 'Gas Bill (BDT)',
    pCurrent: 'Electricity Bill (BDT)',
    pMoila: 'Garbage Bill (BDT)',
    pOther: 'Other Bill (BDT)',
    pPaid: 'Amount Paid (BDT)',
    pPaidDate: 'Payment Date (DD/MM/YYYY)',
    saveBtn: 'Save Record',
    searchPlaceholder: '🔍 Search by flat no or tenant name...',
    filterAll: 'All',
    filterPaid: 'Paid',
    filterDue: 'Due',
    lockedTitle: '🔒 Flat: ',
    lockedTag: ' - [Locked]',
    proReq: 'PRO Required',
    lockedDesc: 'Free plan supports up to 3 flats. Upgrade to Pro to unlock this flat details and billing records.',
    unlockBtn: '🔓 Get Pro Plan to Unlock (99 BDT/mo)',
    statusPaid: 'Paid: ৳',
    statusDue: 'Due: ৳',
    monthLbl: 'Month',
    joinLbl: 'Joined',
    mobileLbl: 'Mobile',
    advLbl: 'Advance',
    prevDueWarn: '⚠️ Previous Due: ৳',
    rentLbl: 'Rent',
    gasLbl: 'Gas',
    currLbl: 'Electricity',
    moilaLbl: 'Garbage',
    otherLbl: 'Other',
    totalLbl: 'Total',
    paidLbl: 'Paid',
    dateLbl: 'Date',
    detailsBtn: '📋 Details',
    receiptBtn: '🧾 Receipt',
    editBtn: '✏️ Edit',
    deleteBtn: '🗑️ Delete',
    historyTitle: '📜 Complete Flat & Tenant History',
    tenantLbl: 'Tenant',
    supportText: 'Contact on WhatsApp for any assistance',
    dueStatus: 'Due'
  }
};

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
  const [lang, setLang] = useState('bn');
  const t = TR[lang];
  const toggleLang = () => setLang(lang === 'bn' ? 'en' : 'bn');

  const [user, setUser] = useState(null), [ownerName, setOwnerName] = useState(''), [email, setEmail] = useState(''), [password, setPassword] = useState(''), [isRegister, setIsRegister] = useState(false), [loading, setLoading] = useState(false);
  const [flats, setFlats] = useState([]), [isPro, setIsPro] = useState(false), [payStatus, setPayStatus] = useState('free'), [proExpiry, setProExpiry] = useState('');
  const [filter, setFilter] = useState('all'), [selectedMonth, setSelectedMonth] = useState('all'), [search, setSearch] = useState('');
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
  }, []);
  useEffect(() => { if (user) fetchData(); }, [user]);

  const calcTotal = (i) => {
    const bills = (Number(i.gas_bill) || 0) + (Number(i.current_bill) || 0) + (Number(i.moila_bill) || 0) + (Number(i.other_bill) || 0);
    return Number(i.rent || 0) + (bills > 0 ? bills : Number(i.utility || 0)) + Number(i.prev_due || 0);
  };

  const fetchData = async () => {
    let activePro = false;
    const fallbackName = user.email ? user.email.split('@')[0] : 'বাড়ির মালিক';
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

    const { data: f, error: fErr } = await supabase.from('flats').select('*').eq('user_id', user.id).order('created_at', { ascending: false });
    if (fErr) {
      showMsg('ডেটা লোড সমস্যা', fErr.message);
      return;
    }
    if (f) {
      setFlats(f);
      setSelectedMonth('all');
    }
  };
  const handleAuth = async () => {
    if (isRegister && !ownerName.trim()) return showMsg('নাম দিন / Name Required', 'বাড়ির মালিকের নাম লিখুন');
    if (!email.trim() || !password.trim()) return showMsg('তথ্য দিন / Info Required', 'ইমেইল এবং পাসওয়ার্ড দিন');
    setLoading(true);
    try {
      const { data, error } = isRegister ? await supabase.auth.signUp({ email: email.trim(), password: password.trim() }) : await supabase.auth.signInWithPassword({ email: email.trim(), password: password.trim() });
      setLoading(false);
      if (error) return showMsg('সমস্যা / Error', error.message);
      if (data?.user) setUser(data.user);
      else { showMsg('সফল / Success', 'অ্যাকাউন্ট তৈরি হয়েছে! এবার লগইন করুন।'); setIsRegister(false); }
    } catch (err) { setLoading(false); showMsg('নেটওয়ার্ক সমস্যা / Network Error', err.message); }
  };

  const handleForgotPassword = async () => {
    if (!email.trim()) return showMsg('ইমেইল দিন', 'আগে উপরের ঘরে আপনার অ্যাকাউন্টের ইমেইলটি লিখুন, তারপর এই বাটনে ক্লিক করুন।');
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim());
    setLoading(false);
    if (error) return showMsg('সমস্যা', error.message);
    showMsg('ইমেইল পাঠানো হয়েছে!', 'আপনার ইমেইল ইনবক্স (বা Spam ফোল্ডার) চেক করুন।');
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
    setHistoryFlat(null);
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
      if (data && data.length > 0) setFlats(flats.map((f) => (f.id === editId ? data[0] : f)));
      showMsg('সফল / Success', 'তথ্য আপডেট হয়েছে!');
    } else {
      const { data, error } = await supabase.from('flats').insert([itemData]).select();
      if (error) return showMsg('সেভ হয়নি', error.message);
      if (data && data.length > 0) setFlats([data[0], ...flats]);
    }
    resetForm();
  };

  const deleteFlat = async (id) => {
    const confirmTxt = lang === 'bn' ? 'আপনি কি নিশ্চিত যে এই তথ্যটি ডিলিট করতে চান?' : 'Are you sure you want to delete this record?';
    if (Platform.OS === 'web' && !window.confirm(confirmTxt)) return;
    const { error } = await supabase.from('flats').delete().eq('id', id);
    if (error) return showMsg('ডিলিট হয়নি', error.message);
    const updatedList = flats.filter((item) => item.id !== id);
    setFlats(updatedList);
    if (historyFlat) {
      const remaining = updatedList.filter((f) => f.flat_no === historyFlat.flat_no);
      if (remaining.length === 0) setHistoryFlat(null);
    }
  };

  const submitPayment = async () => {
    if (!trxId.trim()) return showMsg('TrxID দিন', 'টাকা পাঠানোর পর TrxID লিখুন');
    const { error } = await supabase.from('profiles').update({ trx_id: trxId, payment_method: payMethod, status: 'pending' }).eq('id', user.id);
    if (error) return showMsg('সমস্যা', error.message);
    setPayStatus('pending'); setShowPayModal(false); showMsg('ধন্যবাদ!', `পেমেন্ট তথ্য জমা হয়েছে। যাচাই করে শীঘ্রই Pro চালু করা হবে।`);
  };

  const shareReceipt = async (item) => {
    const total = calcTotal(item), due = total - Number(item.paid || 0);
    const isBn = lang === 'bn';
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
      ctx.font = 'bold 26px sans-serif';
      ctx.fillText(isBn ? `🏠 BariWala (বাড়িওয়ালা) - ভাড়ার রসিদ` : `🏠 BariWala - Rent Receipt`, 30, 52);
      ctx.font = '18px sans-serif';
      ctx.fillText(
        isBn
          ? `মাস: ${item.billing_month || getCurrentMonth()} | মালিক: ${ownerName}`
          : `Month: ${item.billing_month || getCurrentMonth()} | Owner: ${ownerName}`,
        30,
        88
      );

      ctx.fillStyle = '#222222';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText(
        isBn
          ? `ফ্ল্যাট নং: ${item.flat_no}   |   ভাড়াটিয়া: ${item.tenant}`
          : `Flat No: ${item.flat_no}   |   Tenant: ${item.tenant}`,
        30,
        155
      );
      ctx.font = '17px sans-serif';
      ctx.fillStyle = '#555555';
      ctx.fillText(
        isBn
          ? `মোবাইল: ${item.phone}  |  NID: ${item.nid || 'N/A'}`
          : `Mobile: ${item.phone}  |  NID: ${item.nid || 'N/A'}`,
        30,
        188
      );
      ctx.fillText(
        isBn
          ? `বাসায় ওঠার তারিখ: ${item.join_date || '-'}  |  অ্যাডভান্স: ৳${item.advance || 0}`
          : `Joining Date: ${item.join_date || '-'}  |  Advance: ৳${item.advance || 0}`,
        30,
        218
      );

      ctx.strokeStyle = '#DDDDDD';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(30, 240); ctx.lineTo(570, 240); ctx.stroke();

      const rows = isBn
        ? [
            ['আগের মাসের বকেয়া', `৳${item.prev_due || 0}`],
            ['মাসিক ভাড়া', `৳${item.rent || 0}`],
            ['গ্যাস বিল', `৳${item.gas_bill || 0}`],
            ['কারেন্ট বিল', `৳${item.current_bill || 0}`],
            ['ময়লা বিল', `৳${item.moila_bill || 0}`],
            ['অন্যান্য বিল', `৳${item.other_bill || 0}`]
          ]
        : [
            ['Previous Due', `৳${item.prev_due || 0}`],
            ['Monthly Rent', `৳${item.rent || 0}`],
            ['Gas Bill', `৳${item.gas_bill || 0}`],
            ['Electricity Bill', `৳${item.current_bill || 0}`],
            ['Garbage Bill', `৳${item.moila_bill || 0}`],
            ['Other Bill', `৳${item.other_bill || 0}`]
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
      ctx.fillText(isBn ? 'সর্বমোট বিল:' : 'Total Bill:', 35, y + 25);
      ctx.fillText(`৳${total}`, 460, y + 25);

      ctx.fillStyle = '#2E7D32';
      ctx.fillText(isBn ? `জমা (${item.paid_date || '-'}):` : `Paid (${item.paid_date || '-'}):`, 35, y + 68);
      ctx.fillText(`৳${item.paid || 0}`, 460, y + 68);

      ctx.fillStyle = due > 0 ? '#C62828' : '#1B5E20';
          ctx.fillText(
        due > 0 ? (isBn ? 'বর্তমান বকেয়া:' : 'Current Due:') : (isBn ? 'অবস্থা:' : 'Status:'),
        35,
        y + 112
      );
      ctx.fillText(
        due > 0 ? `৳${due}` : (isBn ? `পরিশোধিত (৳${item.paid || total})` : `Paid (৳${item.paid || total})`),
        430,
        y + 112
      );

      ctx.fillStyle = '#F5F5F5';
      ctx.fillRect(0, 700, 600, 60);
      ctx.fillStyle = '#777777';
      ctx.font = '15px sans-serif';
      ctx.fillText(`Generated by BariWala  •  Developed by ${OWNER_NAME}`, 30, 736);

      const fileName = `Receipt_${item.flat_no}_${item.tenant}_${isBn ? 'BN' : 'EN'}.jpg`;
      const link = document.createElement('a');
      link.download = fileName;
      link.href = canvas.toDataURL('image/jpeg', 0.95);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showMsg(
        isBn ? 'ডাউনলোড সফল!' : 'Download Complete!',
        isBn
          ? 'বাংলা রসিদ JPG ছবিটি আপনার ডাউনলোড ফোল্ডারে সেভ হয়েছে।'
          : 'English Receipt JPG image has been saved to your downloads folder.'
      );
    }
  };

  const renderStylishLogo = (isHeader = false) => h(View, { style: { flexDirection: 'row', alignItems: 'center', justifyContent: isHeader ? 'flex-start' : 'center' } },
    h(Text, { style: { fontSize: isHeader ? 22 : 34, marginRight: 6 } }, '🏠'),
    h(Text, { style: { fontSize: isHeader ? 22 : 34, fontWeight: '900', color: isHeader ? '#FFFFFF' : '#0F172A', letterSpacing: 0.8 } }, 'Bari'),
    h(Text, { style: { fontSize: isHeader ? 22 : 34, fontWeight: '900', color: isHeader ? '#FFD54F' : '#2563EB', letterSpacing: 0.8 } }, 'Wala'),
    h(View, { style: { backgroundColor: isHeader ? 'rgba(255,255,255,0.2)' : '#EFF6FF', paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6, marginLeft: 7 } },
      h(Text, { style: { fontSize: isHeader ? 11 : 13, fontWeight: 'bold', color: isHeader ? '#FFF' : '#1D4ED8' } }, 'বাড়িওয়ালা')
    ),
    isHeader && isPro && h(View, { style: { backgroundColor: '#FFC107', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, marginLeft: 6 } },
      h(Text, { style: { fontSize: 10, fontWeight: '900', color: '#000' } }, 'PRO')
    )
  );

  const selectedFlatHistory = historyFlat ? flats.filter((f) => f.flat_no === historyFlat.flat_no) : [];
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
      h(Text, { style: { fontSize: 13, color: '#2E7D32', fontWeight: 'bold', marginBottom: 6 } }, t.supportText),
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
      h(View, { style: { alignItems: 'flex-end', marginBottom: 15 } },
        h(TouchableOpacity, { onPress: toggleLang, style: s.langBtnAuth },
          h(Text, { style: s.langBtnAuthTxt }, t.switchLang)
        )
      ),
      renderStylishLogo(false),
      h(Text, { style: [s.sub, { marginTop: 6 }] }, t.tagline),
      h(View, { style: s.card },
        h(Text, { style: s.title }, isRegister ? t.regTitle : t.loginTitle),
        isRegister && h(TextInput, { style: s.input, placeholder: t.ownerPlaceholder, value: ownerName, onChangeText: setOwnerName }),
        h(TextInput, { style: s.input, placeholder: t.emailPlaceholder, value: email, onChangeText: setEmail, autoCapitalize: 'none' }),
        h(TextInput, { style: s.input, placeholder: t.passPlaceholder, value: password, onChangeText: setPassword, secureTextEntry: true }),
        h(TouchableOpacity, { style: s.btn, onPress: handleAuth, disabled: loading }, h(Text, { style: s.btnTxt }, loading ? t.wait : isRegister ? t.signupBtn : t.loginBtn)),
        h(TouchableOpacity, { onPress: () => setIsRegister(!isRegister) }, h(Text, { style: s.link }, isRegister ? t.haveAcc : t.noAcc)),
        !isRegister && h(TouchableOpacity, { onPress: handleForgotPassword, style: { marginTop: 8 } },
          h(Text, { style: { textAlign: 'center', color: '#C62828', fontSize: 13, fontWeight: 'bold' } }, t.forgotPass)
        )
      ),
      renderSupportFooter()
    );
  }

  return h(SafeAreaView, { style: s.container },
    h(View, { style: s.header },
      h(View, null,
        renderStylishLogo(true),
        h(Text, { style: [s.hSub, { marginTop: 3 }] }, isPro ? (proExpiry ? `${t.expiry}: ${proExpiry}` : t.unlimitedActive) : `${t.freePlan} (${Math.min(uniqueFlatsCount, 3)}/3${t.flatsActive})`)
      ),
      h(View, { style: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' } },
        h(TouchableOpacity, { onPress: toggleLang, style: [s.outBtn, { backgroundColor: '#FFD54F' }] },
          h(Text, { style: [s.outTxt, { color: '#0F172A' }] }, t.switchLang)
        ),
        h(TouchableOpacity, { onPress: openProfileSettings, style: [s.outBtn, { backgroundColor: '#E3F2FD' }] },
          h(Text, { style: [s.outTxt, { color: '#0D47A1' }] }, `👤 ${ownerName} ⚙️`)
        ),
        h(TouchableOpacity, { onPress: async () => { await supabase.auth.signOut(); setUser(null); setOwnerName(''); setShowProfileBox(false); }, style: s.outBtn },
          h(Text, { style: s.outTxt }, t.logout)
        )
      )
    ),
    h(ScrollView, { contentContainerStyle: s.pad },
      showProfileBox && h(View, { style: [s.card, { borderWidth: 1, borderColor: '#1565C0', marginBottom: 10 }] },
        h(Text, { style: s.title }, t.profileTitle),
        h(Text, { style: { fontSize: 12, color: '#555', marginBottom: 6 } }, `${t.emailLbl}: ${user.email}`),
        h(TextInput, { style: s.input, placeholder: t.newOwnerPlaceholder, value: editOwnerName, onChangeText: setEditOwnerName }),
        h(TextInput, { style: s.input, placeholder: t.newPassPlaceholder, value: newPassword, onChangeText: setNewPassword, secureTextEntry: true }),
        h(View, { style: { flexDirection: 'row', gap: 8 } },
          h(TouchableOpacity, { style: [s.btn, { flex: 1 }], onPress: updateProfileAndPassword }, h(Text, { style: s.btnTxt }, t.updateBtn)),
          h(TouchableOpacity, { style: [s.btn, { flex: 1, backgroundColor: '#757575' }], onPress: () => setShowProfileBox(false) }, h(Text, { style: s.btnTxt }, t.closeBtn))
        )
      ),
      !isPro && h(TouchableOpacity, { style: s.proBanner, onPress: () => setShowPayModal(true) },
        h(Text, { style: s.proBannerTxt }, payStatus === 'pending' ? t.pendingMsg : (monthFlats.length > 3 ? t.lockedBannerPrefix + (monthFlats.length - 3) + t.lockedBannerSuffix : t.upgradeBanner))
      ),
      h(ScrollView, { horizontal: true, showsHorizontalScrollIndicator: false, style: { marginBottom: 10 } },
        allMonths.map((m) => h(TouchableOpacity, {
          key: m,
          style: [s.rBtn, { marginRight: 6, paddingHorizontal: 12, backgroundColor: selectedMonth === m ? '#0D47A1' : '#E3F2FD' }],
          onPress: () => setSelectedMonth(m)
        }, h(Text, { style: [s.rTxt, { color: selectedMonth === m ? '#FFF' : '#0D47A1' }] }, m === 'all' ? t.allMonths : '📅 ' + m)))
      ),
      h(View, { style: s.row },
        h(View, { style: [s.statBig, { backgroundColor: '#FFEBEE', borderColor: '#FFCDD2', borderWidth: 1 }] },
          h(Text, { style: [s.sLbl, { color: '#B71C1C', fontWeight: 'bold' }] }, t.totalDueLbl),
          h(Text, { style: [s.sValBig, { color: '#C62828' }] }, '৳' + (totalDue > 0 ? totalDue : 0))
        ),
        h(View, { style: [s.statBig, { backgroundColor: '#E8F5E9', borderColor: '#C8E6C9', borderWidth: 1 }] },
          h(Text, { style: [s.sLbl, { color: '#1B5E20', fontWeight: 'bold' }] }, t.totalPaidLbl),
          h(Text, { style: [s.sValBig, { color: '#2E7D32' }] }, '৳' + totalCollected)
        )
      ),
      h(View, { style: [s.row, { marginTop: 8 }] },
        h(View, { style: [s.stat, { backgroundColor: '#E3F2FD' }] }, h(Text, { style: s.sLbl }, t.totalBillLbl), h(Text, { style: s.sVal }, '৳' + totalRent)),
        h(View, { style: [s.stat, { backgroundColor: '#F3E5F5' }] }, h(Text, { style: s.sLbl }, t.totalAdvLbl), h(Text, { style: [s.sVal, { color: '#6A1B9A' }] }, '৳' + totalAdvance)),
        h(View, { style: [s.stat, { backgroundColor: '#FFF3E0' }] }, h(Text, { style: s.sLbl }, `${t.filterPaid}/${t.filterDue}`), h(Text, { style: [s.sVal, { color: '#E65100' }] }, `${paidCount}${t.unitTi} / ${dueCount}${t.unitTi}`))
      ),
      h(TouchableOpacity, { style: s.addBtn, onPress: handleOpenAddForm }, h(Text, { style: s.btnTxt }, showForm ? t.closeForm : t.openForm)),
      showForm && h(View, { style: s.card },
        h(Text, { style: s.title }, editId ? t.editFormTitle : t.addFormTitle),
        h(TextInput, { style: s.input, placeholder: t.pMonth, value: billingMonth, onChangeText: setBillingMonth }),
        h(TextInput, { style: s.input, placeholder: t.pFlat, value: flatNo, onChangeText: setFlatNo }),
        h(TextInput, { style: s.input, placeholder: t.pTenant, value: tenant, onChangeText: setTenant }),
        h(TextInput, { style: s.input, placeholder: t.pPhone, keyboardType: 'phone-pad', value: phone, onChangeText: setPhone }),
        h(TextInput, { style: s.input, placeholder: t.pNid, keyboardType: 'numeric', value: nid, onChangeText: setNid }),
        h(TextInput, { style: s.input, placeholder: t.pJoin, value: joinDate, onChangeText: setJoinDate }),
        h(TextInput, { style: s.input, placeholder: t.pAdv, keyboardType: 'numeric', value: advance, onChangeText: setAdvance }),
        h(TextInput, { style: s.input, placeholder: t.pPrevDue, keyboardType: 'numeric', value: prevDue, onChangeText: setPrevDue }),
        h(TextInput, { style: s.input, placeholder: t.pRent, keyboardType: 'numeric', value: rent, onChangeText: setRent }),
        h(TextInput, { style: s.input, placeholder: t.pGas, keyboardType: 'numeric', value: gasBill, onChangeText: setGasBill }),
        h(TextInput, { style: s.input, placeholder: t.pCurrent, keyboardType: 'numeric', value: currentBill, onChangeText: setCurrentBill }),
        h(TextInput, { style: s.input, placeholder: t.pMoila, keyboardType: 'numeric', value: moilaBill, onChangeText: setMoilaBill }),
        h(TextInput, { style: s.input, placeholder: t.pOther, keyboardType: 'numeric', value: otherBill, onChangeText: setOtherBill }),
        h(TextInput, { style: s.input, placeholder: t.pPaid, keyboardType: 'numeric', value: paid, onChangeText: setPaid }),
        h(TextInput, { style: s.input, placeholder: t.pPaidDate, value: paidDate, onChangeText: setPaidDate }),
        h(TouchableOpacity, { style: s.btn, onPress: saveFlat }, h(Text, { style: s.btnTxt }, editId ? t.updateBtn : t.saveBtn))
      ),
      h(TextInput, { style: [s.input, { marginTop: 10, backgroundColor: '#FFF' }], placeholder: t.searchPlaceholder, value: search, onChangeText: setSearch }),
      h(View, { style: { flexDirection: 'row', gap: 6, marginBottom: 10 } },
        h(TouchableOpacity, { style: [s.rBtn, { flex: 1, backgroundColor: filter === 'all' ? '#1565C0' : '#E0E0E0' }], onPress: () => setFilter('all') }, h(Text, { style: [s.rTxt, { color: filter === 'all' ? '#FFF' : '#333' }] }, `${t.filterAll} (${unlockedMonthFlats.length})`)),
        h(TouchableOpacity, { style: [s.rBtn, { flex: 1, backgroundColor: filter === 'paid' ? '#2E7D32' : '#E8F5E9' }], onPress: () => setFilter('paid') }, h(Text, { style: [s.rTxt, { color: filter === 'paid' ? '#FFF' : '#2E7D32' }] }, `${t.filterPaid} (${paidCount})`)),
        h(TouchableOpacity, { style: [s.rBtn, { flex: 1, backgroundColor: filter === 'due' ? '#C62828' : '#FFEBEE' }], onPress: () => setFilter('due') }, h(Text, { style: [s.rTxt, { color: filter === 'due' ? '#FFF' : '#C62828' }] }, `${t.filterDue} (${dueCount})`))
      ),
      filteredFlats.map((item) => {
        const locked = isItemLocked(item);
        if (locked) {
          return h(View, { key: item.id, style: [s.fCard, { backgroundColor: '#F5F5F5', borderColor: '#BDBDBD', borderWidth: 1 }] },
            h(View, { style: s.fTop },
              h(Text, { style: [s.fTitle, { color: '#616161' }] }, t.lockedTitle + item.flat_no + t.lockedTag),
              h(Text, { style: [s.badge, { backgroundColor: '#FFE082', color: '#E65100' }] }, t.proReq)
            ),
            h(Text, { style: [s.fDet, { color: '#757575', marginTop: 4 }] }, t.lockedDesc),
            h(TouchableOpacity, { style: [s.btn, { marginTop: 10, backgroundColor: '#E65100', paddingVertical: 8 }], onPress: () => setShowPayModal(true) },
              h(Text, { style: s.btnTxt }, t.unlockBtn)
            )
          );
        }

        const total = calcTotal(item), due = total - Number(item.paid || 0);
        return h(View, { key: item.id, style: s.fCard },
          h(View, { style: s.fTop },
            h(Text, { style: s.fTitle }, item.flat_no + ' - ' + item.tenant),
            h(Text, { style: [s.badge, { backgroundColor: due <= 0 ? '#C8E6C9' : '#FFCDD2', color: due <= 0 ? '#1B5E20' : '#B71C1C' }] }, due <= 0 ? t.statusPaid + (item.paid || total) : t.statusDue + due)
          ),
          h(Text, { style: [s.fDet, { color: '#475569', fontWeight: '600', marginTop: 2 }] }, `📞 ${t.mobileLbl}: ${item.phone}`),
          h(View, { style: { flexDirection: 'row', gap: 8, marginTop: 10 } },
            h(TouchableOpacity, { style: [s.rBtn, { flex: 1, backgroundColor: '#0D47A1', paddingVertical: 9 }], onPress: () => setHistoryFlat(item) },
              h(Text, { style: [s.rTxt, { color: '#FFFFFF', fontSize: 13 }] }, t.detailsBtn)
            ),
            h(TouchableOpacity, { style: [s.rBtn, { flex: 1, backgroundColor: '#E8F5E9', paddingVertical: 9, borderWidth: 1, borderColor: '#A5D6A7' }], onPress: () => shareReceipt(item) },
              h(Text, { style: [s.rTxt, { color: '#1B5E20', fontSize: 13 }] }, t.receiptBtn)
            )
          )
        );
      }),
      renderSupportFooter()
    ),
    historyFlat && h(View, { style: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.65)', justifyContent: 'center', padding: 14, zIndex: 999 } },
      h(View, { style: [s.card, { maxHeight: '88%', padding: 15 }] },
        h(Text, { style: [s.title, { color: '#0D47A1', marginBottom: 4, fontSize: 17 }] }, `${t.historyTitle} (${historyFlat.flat_no})`),
        h(Text, { style: { fontSize: 13, color: '#333', fontWeight: 'bold', marginBottom: 2 } }, `${t.tenantLbl}: ${historyFlat.tenant} | ${t.mobileLbl}: ${historyFlat.phone}`),
        h(Text, { style: { fontSize: 12, color: '#555', marginBottom: 10 } }, `NID: ${historyFlat.nid || 'N/A'} | ${t.joinLbl}: ${historyFlat.join_date || '-'} | ${t.advLbl}: ৳${historyFlat.advance || 0}`),
        h(View, { style: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#F1F5F9', padding: 10, borderRadius: 8, marginBottom: 10 } },
          h(Text, { style: { fontSize: 12, fontWeight: 'bold', color: '#0F172A' } }, `${t.totalLbl}: ৳${historyTotalBill}`),
          h(Text, { style: { fontSize: 12, fontWeight: 'bold', color: '#2E7D32' } }, `${t.paidLbl}: ৳${historyTotalPaid}`),
          h(Text, { style: { fontSize: 12, fontWeight: 'bold', color: '#C62828' } }, `${t.filterDue}: ৳${historyTotalDue > 0 ? historyTotalDue : 0}`)
        ),
        h(ScrollView, { style: { marginBottom: 10 } },
          selectedFlatHistory.map((hItem) => {
            const mTotal = calcTotal(hItem);
            const mDue = mTotal - Number(hItem.paid || 0);
            return h(View, { key: hItem.id, style: { backgroundColor: '#FAFAFA', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 8, padding: 10, marginBottom: 8 } },
              h(View, { style: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' } },
                h(Text, { style: { fontWeight: 'bold', color: '#1565C0', fontSize: 14 } }, '📅 ' + (hItem.billing_month || 'N/A')),
                h(Text, { style: { fontWeight: 'bold', fontSize: 13, color: mDue <= 0 ? '#2E7D32' : '#C62828' } }, mDue <= 0 ? t.statusPaid + (hItem.paid || mTotal) : t.statusDue + mDue)
              ),
              Number(hItem.prev_due) > 0 && h(Text, { style: { fontSize: 12, color: '#C62828', fontWeight: 'bold', marginTop: 3 } }, t.prevDueWarn + hItem.prev_due),
              h(Text, { style: { fontSize: 12, color: '#555', marginTop: 4 } }, `${t.rentLbl}: ৳${hItem.rent || 0} | ${t.gasLbl}: ৳${hItem.gas_bill || 0} | ${t.currLbl}: ৳${hItem.current_bill || 0}`),
              h(Text, { style: { fontSize: 12, color: '#555', marginTop: 2 } }, `${t.moilaLbl}: ৳${hItem.moila_bill || 0} | ${t.otherLbl}: ৳${hItem.other_bill || 0}`),
              h(Text, { style: { fontSize: 13, color: '#222', fontWeight: '600', marginTop: 4 } }, `${t.totalLbl}: ৳${mTotal} | ${t.paidLbl}: ৳${hItem.paid || 0} (${t.dateLbl}: ${hItem.paid_date || t.dueStatus})`),
              h(View, { style: { flexDirection: 'row', gap: 8, marginTop: 8 } },
                h(TouchableOpacity, { style: [s.rBtn, { flex: 1, backgroundColor: '#FFF3E0', borderWidth: 1, borderColor: '#FFE0B2' }], onPress: () => startEdit(hItem) },
                  h(Text, { style: [s.rTxt, { color: '#E65100' }] }, t.editBtn)
                ),
                h(TouchableOpacity, { style: [s.rBtn, { flex: 1, backgroundColor: '#FFEBEE', borderWidth: 1, borderColor: '#FFCDD2' }], onPress: () => deleteFlat(hItem.id) },
                  h(Text, { style: [s.rTxt, { color: '#C62828' }] }, t.deleteBtn)
                )
              )
            );
          })
        ),
        h(TouchableOpacity, { style: [s.btn, { backgroundColor: '#475569' }], onPress: () => setHistoryFlat(null) },
          h(Text, { style: s.btnTxt }, t.closeBtn)
        )
      )
    ),
    h(PayModal, { visible: showPayModal, onClose: () => setShowPayModal(false), payNumber: PAYMENT_NUMBER, payMethod: payMethod, setPayMethod: setPayMethod, trxId: trxId, setTrxId: setTrxId, onSubmit: submitPayment, lang: lang })
  );
}
