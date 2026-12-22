"""Horror special: Ashwatthama (Sauptika Parva) framed by the Asirgarh legend. Run: python3 episodes/batches/horror1.py [day]"""
import json, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(Path(__file__).parent))
from batch1 import L, S, fix_caps
F = lambda w: {'from': w}

ASH = {'base': 'arjun', 'cloth': '#2a2a3a', 'clothShade': '#1a1a26', 'trim': '#8a8a9a', 'turban': 'jata', 'hair': '#1a120c', 'beard': 'full', 'mark': None, 'prop': None, 'gem': True, 'iris': '#2a1a10'}
NARRATOR, V_ASH, V_KRISHNA = 'Aano0MRpH01ekWzUtv60', 'zls5CqZjXrhnFftrAPoh', 'qDuRKMlYmrm8trt5QyBn'   # ElevenLabs: Shardul K (deep horror storyteller), Aarush (intense horror, dialogue), Taksh (powerful, commanding)
def V(line, vid): line['voice_id'] = vid; return line
EP = dict(topic='Ashwatthama: the night massacre and the curse (horror special)', series='Mahabharata', event=None, niche=True, style='emotional', hook_style='secret', genre='horror', voice_id=NARRATOR, speed=1.02,
  cast={'ash': ASH,
        'ashCursed': dict(ASH, gem=False, wound=True, glowEyes=True, hair='#4a4844', skin='#a8988a', skinShade='#857668', cloth='#3a3630', clothShade='#24221e', trim='#5a564e', browUp=0),
        'ashMad': dict(ASH, glowEyes=True)},
  cover={'title': 'हर सुबह मंदिर में|ताज़े फूल... कौन चढ़ाता है?', 'sub': 'अश्वत्थामा', 'who': 'ashCursed', 'set': 'fort3d'},
  sources=['Vyasa Mahabharata, Sauptika Parva 1 (the owl and the crows), 6-8 (the being at the gate, Shiva, the night massacre), 10-16 (Draupadi, the gem, the Brahmashira, Krishna\'s curse of 3000 years)',
           'Asirgarh fort (Burhanpur, MP): local belief that Ashwatthama worships at the Gupteshwar Mahadev temple (folk tradition)'],
  lines=[
  L('Raat ke teen baje... Asirgarh ke qile ka ek puraana Shiv mandir.', 'रात के तीन बजे... असीरगढ़ के क़िले का एक पुराना शिव मंदिर।', 'रात के *तीन बजे | *असीरगढ़ का क़िला | पुराना *शिव मंदिर',
    S('place', set='fort3d', camera='pushin', heartbeat=True)),
  L('Pujaari subah pahunchte hain... to shivling par pehle se taaze phool chadhe milte hain.', 'पुजारी सुबह पहुँचते हैं... तो शिवलिंग पर पहले से ताज़े फूल चढ़े मिलते हैं।', 'पुजारी *सुबह पहुँचते | पहले से *ताज़े फूल',
    S('place', set='fort3d', seqStart=0.5), S('bigtext', **F('phool'), text='ताज़े फूल', set='fort3d', grade='cold')),
  L('Kaun chadhaata hai? Gaon waale bas ek naam phusphusaate hain.', 'कौन चढ़ाता है? गाँव वाले बस एक नाम फुसफुसाते हैं।', '*कौन चढ़ाता है? | एक *नाम',
    S('bigtext', text='कौन?', set='banyan3d', grade='night'), S('place', **F('naam'), set='banyan3d', seqStart=0.6)),
  L('Ashwatthama.', 'अश्वत्थामा।', '*अश्वत्थामा',
    S('talk', who='ashCursed', set='fort3d', shot='eyes', mood='angry', talk=False, letterbox=True)),
  L('Woh yoddha... jise log maante hain, paanch hazaar saal se maut nahi aayi.', 'वो योद्धा... जिसे लोग मानते हैं, पाँच हज़ार साल से मौत नहीं आई।', 'लोग *मानते हैं | पाँच हज़ार *साल | मौत *नहीं आई',
    S('bigtext', text='५०००', sub='साल', set='fort3d', grade='night'), S('hero', **F('maut'), who='ashCursed', set='fort3d', camera='low', grade='night', flag=False, mood='angry')),
  L('Par ye shraap mila kyun? Kahaani shuru hoti hai Kurukshetra ki aakhri raat se.', 'पर ये श्राप मिला क्यों? कहानी शुरू होती है कुरुक्षेत्र की आख़िरी रात से।', 'श्राप *मिला क्यों? | *आख़िरी रात',
    S('date', big='१८', sub='वीं रात', set='camp3d'), S('place', **F('aakhri'), set='camp3d', camera='pullout')),
  L('Duryodhan tooti jaangh ke saath zameen par pada tha. Aur Dronacharya ke bete ne kasam khaayi.', 'दुर्योधन टूटी जाँघ के साथ ज़मीन पर पड़ा था। और द्रोणाचार्य के बेटे ने क़सम खाई।', 'टूटी *जाँघ | द्रोणाचार्य का *बेटा | क़सम *खाई',
    S('talk', who='duryodhan', set='camp3d', shot='close', mood='sad', talk=False, grade='blood')),
  V(L('Aaj raat... Pandavon ka ant hoga.', 'आज रात... पांडवों का अंत होगा।', 'आज *रात | पांडवों का *अंत',
    S('talk', who='ash', set='camp3d', shot='close', mood='fierce')), V_ASH),
  L('Par jeet Pandavon ki ho chuki thi. Woh akela kya karta?', 'पर जीत पांडवों की हो चुकी थी। वो अकेला क्या करता?', 'जीत *पांडवों की | वो *अकेला | क्या *करता?',
    S('hero', who='ash', set='camp3d', flag=False, mood='angry', grade='night')),
  L('Tabhi usne ek bargad ke ped par dekha...', 'तभी उसने एक बरगद के पेड़ पर देखा...', 'एक *बरगद | पेड़ पर *देखा',
    S('place', set='banyan3d', camera='tiltup', heartbeat=True)),
  L('Ek ullu, andhere mein chupchaap utra... aur sote hue kauvon ko, ek ek karke maar daala.', 'एक उल्लू, अँधेरे में चुपचाप उतरा... और सोते हुए कौओं को, एक एक करके मार डाला।', 'एक *उल्लू | *चुपचाप उतरा | सोते हुए *कौए',
    S('place', set='banyan3d'), S('bigtext', **F('sote'), text='सोते हुए', set='banyan3d', grade='blood'), S('place', **F('maar'), set='burning3d', grade='blood', seqStart=0.3)),
  L('Ashwatthama ki aankhein chamak uthi. Use raasta mil gaya tha.', 'अश्वत्थामा की आँखें चमक उठीं। उसे रास्ता मिल गया था।', 'आँखें *चमक उठीं | *रास्ता मिल गया',
    S('talk', who='ashMad', set='banyan3d', shot='eyes', mood='sly', talk=False)),
  L('Pandavon ke shivir ke darwaaze par... ek vishaal saaya khada tha.', 'पांडवों के शिविर के दरवाज़े पर... एक विशाल साया खड़ा था।', 'शिविर का *दरवाज़ा | एक विशाल *साया',
    S('place', set='camp3d', letterbox=True), S('divine', **F('saaya'), who='shiva', set='camp3d', arms='open', grade='cold')),
  L('Mahabharat kehta hai, Ashwatthama ne khud ko agni mein arpan kar diya... aur Mahadev ne use raasta de diya.', 'महाभारत कहता है, अश्वत्थामा ने ख़ुद को अग्नि में अर्पण कर दिया... और महादेव ने उसे रास्ता दे दिया।', 'ख़ुद को *अग्नि में | *महादेव ने | रास्ता *दे दिया',
    S('place', set='burning3d', grade='gold'), S('bigtext', **F('Mahadev'), text='महादेव', set='camp3d', grade='gold')),
  L('Andar sab so rahe the.', 'अंदर सब सो रहे थे।', 'अंदर सब *सो रहे थे',
    S('place', set='camp3d', grade='cold'), S('bigtext', **F('so'), text='सन्नाटा', set='camp3d', grade='cold')),
  L('Sabse pehle Dhrishtadyumn. Use hathiyaar se marne ka samman bhi nahi diya.', 'सबसे पहले धृष्टद्युम्न। उसे हथियार से मरने का सम्मान भी नहीं दिया।', 'सबसे पहले *धृष्टद्युम्न | मरने का *सम्मान भी नहीं',
    S('attack', who='ashMad', set='camp3d', weapon='sword'), S('bigtext', **F('samman'), text='बिना हथियार', set='camp3d', grade='blood')),
  L('Phir Draupadi ke paanchon bete... apne hi shivir mein.', 'फिर द्रौपदी के पाँचों बेटे... अपने ही शिविर में।', 'द्रौपदी के *पाँचों बेटे | अपने ही *शिविर में',
    S('bigtext', text='५', sub='बेटे', set='camp3d', grade='blood', camera='crash')),
  L('Cheekhein uthi. Shivir mein aag laga di gayi. Jo bhaaga, woh darwaaze par maara gaya.', 'चीख़ें उठीं। शिविर में आग लगा दी गई। जो भागा, वो दरवाज़े पर मारा गया।', '*चीख़ें उठीं | *आग लगा दी | जो *भागा',
    S('place', set='burning3d', camera='handheld'), S('charge', **F('bhaaga'), kind='pandava', flee=True, enemy='#2a2a3a', grade='blood')),
  L('Subah hui... aur jeet ki raat, maatam mein badal gayi.', 'सुबह हुई... और जीत की रात, मातम में बदल गई।', 'सुबह *हुई | *मातम में बदली',
    S('place', set='burning3d', grade='cold'), S('talk', **F('maatam'), who='draupadi', set='burning3d', shot='close', mood='crying', talk=False)),
  L('Bhaagte hue, usne apna aakhri astra... Uttara ke garbh mein pal rahe bachche par chhod diya.', 'भागते हुए, उसने अपना आख़िरी अस्त्र... उत्तरा के गर्भ में पल रहे बच्चे पर छोड़ दिया।', 'आख़िरी *अस्त्र | *गर्भ में बच्चा',
    S('prop', kind='bow', grade='blood'), S('bigtext', **F('garbh'), text='ब्रह्मशिर', set='camp3d', grade='blood')),
  L('Tab Shri Krishna ne shraap diya.', 'तब श्री कृष्ण ने श्राप दिया।', 'श्री कृष्ण का *श्राप',
    S('bigtext', text='श्राप', set='burning3d', grade='blood')),
  V(L('Teen hazaar saal tak tu bhatkega... akela, ghaavon se bhara. Aur koi tujhse baat nahi karega.', 'तीन हज़ार साल तक तू भटकेगा... अकेला, घावों से भरा। और कोई तुझसे बात नहीं करेगा।', '*तीन हज़ार साल | *अकेला, घावों से भरा | कोई *बात नहीं करेगा',
    S('talk', who='krishna', set='camp3d', shot='close', mood='angry'), S('talk', **F('akela'), who='ashCursed', set='fort3d', shot='close', mood='scared', talk=False)), V_KRISHNA),
  L('Uske maathe ki mani chheen li gayi. Aur wahaan reh gaya... ek ghaav, jo kabhi nahi bhara.', 'उसके माथे की मणि छीन ली गई। और वहाँ रह गया... एक घाव, जो कभी नहीं भरा।', 'माथे की *मणि | एक *घाव | कभी *नहीं भरा',
    S('talk', who='ash', set='camp3d', shot='eyes', mood='shocked', talk=False), S('talk', **F('ghaav'), who='ashCursed', set='fort3d', shot='eyes', mood='sad', talk=False, letterbox=True)),
  L('Kehte hain... woh aaj bhi bhatakta hai. Narmada ke jungalon mein, logon se apne ghaav ke liye tel maangta hai.', 'कहते हैं... वो आज भी भटकता है। नर्मदा के जंगलों में, लोगों से अपने घाव के लिए तेल माँगता है।', '*कहते हैं | आज भी *भटकता | घाव के लिए *तेल',
    S('hero', who='ashCursed', set='banyan3d', flag=False, mood='sad', grade='night'), S('place', **F('Narmada'), set='fort3d', camera='pullout')),
  L('To agar kabhi raat mein, koi lamba aadmi, maathe par patti baandhe, tumse tel maange...', 'तो अगर कभी रात में, कोई लंबा आदमी, माथे पर पट्टी बाँधे, तुमसे तेल माँगे...', 'कोई *लंबा आदमी | माथे पर *पट्टी | तेल *माँगे',
    S('talk', who='ashCursed', set='banyan3d', shot='close', mood='calm', talk=False, heartbeat=True)),
  L('...peeche mud kar mat dekhna.', '...पीछे मुड़ कर मत देखना।', 'पीछे *मुड़ कर | मत *देखना',
    S('talk', who='ashCursed', set='fort3d', shot='eyes', mood='angry', talk=False, camera='crash'), S('bigtext', **F('dekhna'), text='पीछे मत देखना', set='fort3d', grade='blood')),
  L('Comment mein likho... tumhare gaon mein aisi kaunsi kahaani hai?', 'कमेंट में लिखो... तुम्हारे गाँव में ऐसी कौन सी कहानी है?', 'कमेंट में *लिखो | तुम्हारे *गाँव की कहानी',
    S('bigtext', text='तुम्हारे गाँव की कहानी?', sub='कमेंट करो', set='camp3d', grade='night')),
  ],
  post={'title': 'हर सुबह मंदिर में ताज़े फूल... कौन चढ़ाता है? | अश्वत्थामा #shorts',
        'description': 'असीरगढ़ के क़िले की वो कहानी, जो गाँव वाले फुसफुसा कर सुनाते हैं। और महाभारत की वो रात, जब अश्वत्थामा ने सोते हुए शिविर पर हमला किया, और श्री कृष्ण ने उसे श्राप दिया। 🔥 कमेंट में लिखो, तुम्हारे गाँव में ऐसी कौन सी कहानी है?\n#Ashwatthama #Mahabharata #HorrorStory #Asirgarh #shorts',
        'tags': ['Ashwatthama', 'Mahabharata', 'horror story', 'Asirgarh fort', 'Sauptika Parva', 'shorts']})

def build(day):
    ep = json.loads(json.dumps(EP))
    for ln in ep['lines']: ln['caps'] = fix_caps(ln['caps'])
    (ROOT / 'episodes' / f'day-{day:03d}.json').write_text(json.dumps({'day': day, **ep}, ensure_ascii=False, indent=1))

if __name__ == '__main__': build(int(sys.argv[1]) if len(sys.argv) > 1 else 904); print('ok')
