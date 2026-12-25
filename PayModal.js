import React from 'react';
import { Modal, View, Text, TextInput, TouchableOpacity } from 'react-native';
import * as stylesModule from './styles';

const s = stylesModule.s || stylesModule.default;
const h = React.createElement;

export default function PayModal({ visible, onClose, payNumber, payMethod, setPayMethod, trxId, setTrxId, onSubmit, lang = 'bn' }) {
  const isBn = lang === 'bn';
  return h(Modal, { visible, transparent: true, animationType: 'fade' },
    h(View, { style: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', padding: 20 } },
      h(View, { style: s.card },
        h(Text, { style: s.title }, isBn ? '👑 BariWala PRO (৯৯ টাকা/মাস)' : '👑 BariWala PRO (99 BDT/Month)'),
        h(Text, { style: { fontSize: 13, color: '#444', marginBottom: 8 } }, (isBn ? 'নম্বর: ' : 'Number: ') + payNumber),
        h(View, { style: { flexDirection: 'row', gap: 8, marginBottom: 8 } },
          ['bKash', 'Nagad'].map((m) => h(TouchableOpacity, {
            key: m,
            style: [s.rBtn, { flex: 1, backgroundColor: payMethod === m ? '#0D47A1' : '#EEE' }],
            onPress: () => setPayMethod(m)
          }, h(Text, { style: [s.rTxt, { color: payMethod === m ? '#FFF' : '#333' }] }, m)))
        ),
        h(TextInput, { style: s.input, placeholder: isBn ? 'Transaction ID (TrxID) লিখুন' : 'Enter Transaction ID (TrxID)', value: trxId, onChangeText: setTrxId }),
        h(View, { style: { flexDirection: 'row', gap: 8 } },
          h(TouchableOpacity, { style: [s.btn, { flex: 1 }], onPress: onSubmit }, h(Text, { style: s.btnTxt }, isBn ? 'জমা দিন' : 'Submit')),
          h(TouchableOpacity, { style: [s.btn, { flex: 1, backgroundColor: '#757575' }], onPress: onClose }, h(Text, { style: s.btnTxt }, isBn ? 'বন্ধ করুন' : 'Close'))
        )
      )
    )
  );
}
