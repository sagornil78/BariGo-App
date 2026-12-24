import React, { useState, useEffect } from 'react';
import { SafeAreaView, View, Text, TextInput, TouchableOpacity, Alert, ScrollView, Platform } from 'react-native';
import { createClient } from '@supabase/supabase-js';
import PayModal from './PayModal';
import { s } from './styles';

const APP_NAME = 'BariGo', OWNER_NAME = 'SaGor', SUPPORT_PHONE = '01611444900', PAYMENT_NUMBER = '01611444900 (bKash Send Money)';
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
  const [flats, setFlats] = useState([]), [isPro, setIsPro] = useState(false), [payStatus, setPayStatus] = useState('free'), [proExpiry, setProExpiry] = useState('');
  const [filter, setFilter] = useState('all'), [selectedMonth, setSelectedMonth] = useState(getCurrentMonth()), [search, setSearch] = useState('');
  const [showProfileBox, setShowProfileBox] = useState(false), [editOwnerName, setEditOwnerName] = useState(''), [newPassword, setNewPassword] = useState('');

  const [flatNo, setFlatNo] = useState(''), [tenant, setTenant] = useState(''), [phone, setPhone] = useState(''), [nid, setNid] = useState('');
  const [joinDate, setJoinDate] = useState(getToday()), [billingMonth, setBillingMonth] = useState(getCurrentMonth());
  const [advance, setAdvance] = useState(''), [prevDue, setPrevDue] = useState(''), [rent, setRent] = useState(''), [gasBill, setGasBill] = useState(''), [currentBill, setCurrentBill] = useState('');
  const [moilaBill, setMoilaBill] = useState(''), [otherBill, setOtherBill] = useState(''), [paid, setPaid] = useState(''), [paidDate, setPaidDate] = useState(getToday());
  const [showForm, setShowForm] = useState(false), [editId, setEditId] = useState(null), [showPayModal, setShowPayModal] = useState(false), [payMethod, setPayMethod] = useState('bKash'), [trxId, setTrxId] = useState('');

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

