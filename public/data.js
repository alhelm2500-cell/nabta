/* بيانات المتجر الافتراضية — تقدر تعدّلها من لوحة المتجر */
window.NABTA_DEFAULTS = {
  sizes: {
    baby: ['0-3 شهور', '3-6 شهور', '6-12 شهر', '12-18 شهر'],
    kids: ['2-3 سنين', '3-4 سنين', '4-5 سنين', '5-6 سنين', '6-7 سنين']
  },
  categories: { baby: 'مواليد وبيبي', kids: 'أطفال' },
  settings: {
    phone: '01093542346',
    wa: '201093542346',
    ig: 'nabtakids',
    delivery: 50,
    freeOver: 1000,
    deliveryQuote: false,
    fb: '',
    pin: '1234'
  },
  products: [
    {
      id: 'p1', name: 'طقم بنوتة وردي', cat: 'baby', isSet: true, price: 420, oldPrice: 0,
      img: 'assets/p1.jpg', badge: 'الأكثر طلبًا', badgeStyle: '',
      desc: 'طقم قطعتين مضلّع بخامة قطن ناعمة: بلوزة بأزرار وبنطلون واسع. دافي ومريح ومناسب للبيت والخروج.',
      sizes: ['0-3 شهور', '3-6 شهور', '6-12 شهر', '12-18 شهر']
    },
    {
      id: 'p2', name: 'أفرول بيبي بيج', cat: 'baby', isSet: false, price: 380, oldPrice: 0,
      img: 'assets/p2.jpg', badge: 'جديد', badgeStyle: 'sage',
      desc: 'أفرول قطعة واحدة بأزرار من تحت وسوستة قدام، برسمة دبدوب لطيفة. مقفول ومريح للبيبي في اللعب والنوم.',
      sizes: ['0-3 شهور', '3-6 شهور', '6-12 شهر', '12-18 شهر']
    },
    {
      id: 'p3', name: 'فستان بيبي أبيض', cat: 'baby', isSet: false, price: 450, oldPrice: 0,
      img: 'assets/p3.jpg', badge: '', badgeStyle: '',
      desc: 'فستان أبيض بأكمام واسعة وتفصيلة من تحت. شكله بسيط وراقي ومناسب للمناسبات والخروج العائلي.',
      sizes: ['3-6 شهور', '6-12 شهر', '12-18 شهر']
    },
    {
      id: 'p4', name: 'طقم بيبي أزرق', cat: 'baby', isSet: true, price: 390, oldPrice: 0,
      img: 'assets/p4.jpg', badge: '', badgeStyle: '',
      desc: 'طقم قطعتين بلون أزرق هادي: تيشيرت نص كم وبنطلون مطابق. خامة قطن خفيفة تناسب الصيف والجو المعتدل.',
      sizes: ['0-3 شهور', '3-6 شهور', '6-12 شهر', '12-18 شهر']
    },
    {
      id: 'p7', name: 'فستان بيبي مطرز', cat: 'baby', isSet: false, price: 470, oldPrice: 0,
      img: 'assets/p7.jpg', badge: '', badgeStyle: '',
      desc: 'فستان أبيض بقصّة واسعة وتفاصيل مطرزة ناعمة. قطعة مميزة للزيارات والصور.',
      sizes: ['3-6 شهور', '6-12 شهر', '12-18 شهر']
    },
    {
      id: 'p5', name: 'طقم أطفال قطن', cat: 'kids', isSet: true, price: 340, oldPrice: 0,
      img: 'assets/p5.jpg', badge: 'بيتطلب كتير', badgeStyle: 'pink',
      desc: 'تيشيرت أبيض بخطوط خفيفة وبنطلون أخضر فاتح بنفس الخامة. مناسب للبيت والنادي والمدرسة.',
      sizes: ['2-3 سنين', '3-4 سنين', '4-5 سنين', '5-6 سنين']
    },
    {
      id: 'p6', name: 'طقم أطفال أصفر', cat: 'kids', isSet: true, price: 330, oldPrice: 0,
      img: 'assets/p6.jpg', badge: '', badgeStyle: '',
      desc: 'طقم أصفر هادي بأزرار قدام وبنطلون مطابق. لون مبهج وخامة مريحة طوال اليوم.',
      sizes: ['2-3 سنين', '3-4 سنين', '4-5 سنين']
    },
    {
      id: 'p8', name: 'طقم أطفال أبيض × أخضر', cat: 'kids', isSet: true, price: 350, oldPrice: 0,
      img: 'assets/p8.jpg', badge: '', badgeStyle: '',
      desc: 'تيشيرت أبيض منقّط وبنطلون أخضر فاتح بنفس الخامة. طقم عملي وسهل التنسيق.',
      sizes: ['3-4 سنين', '4-5 سنين', '5-6 سنين', '6-7 سنين']
    }
  ]
};
