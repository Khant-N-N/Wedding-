import {useEffect,useMemo,useRef,useState,type FormEvent} from 'react';
import {AnimatePresence,motion} from 'framer-motion';
import {ArrowDown,ArrowRight,ArrowLeft,CalendarDays,Check,Heart,Languages,MapPin,Music2,Pause,Play,X} from 'lucide-react';
import photo1 from "./assets/8E3A1107o.webp";
import photo2 from "./assets/8E3A1184p.webp";
import photo3 from "./assets/8E3A1191o.webp";
import photo4 from "./assets/8E3A1208oi.webp";
import storyphoto from "./assets/8E3A1200o.webp";
type Lang='en'|'my';
const WEDDING_DATE=new Date('2027-02-28T16:00:00+06:30');
const COUPLE={one:'Wai Yan',two:'May'};
const VENUE='Innya Kanphyar Monastery, Yangon'; 
const text={
en:{seal:'YOU ARE CORDIALLY INVITED',
    open:'Open invitation',
    invite:'Together with our families,',
    request:'request the pleasure of your company',
    date:'SUNDAY, FEBRUARY 28, 2027',
    time:'Three o’clock in the afternoon',
    count:'Until we say “I do”',
    units:['Days','Hours','Minutes','Seconds'],
    story:'A love worth celebrating',
    storyText:'What began as a chance meeting became our favourite adventure. Through quiet mornings, spontaneous journeys, and all the little moments in between, we found our home in each other. Now, we cannot wait to begin our next chapter with you.',
    gallery:'The moments we treasure',
    sub:'A few frames from our story.',
    rsvp:'Kindly reply',
    rsvpSub:'Your presence would mean the world to us.',
    name:'Your full name',email:'Email address',
    attendance:'Will you be joining us?',
    yes:'Joyfully accepts',
    no:'Regretfully declines',
    guests:'Number of guests',
    note:'A note for the couple (optional)',
    send:'Send RSVP',
    thanks:'Thank you for your response!',
    success:'Your RSVP has been prepared. Connect a form service to receive guest replies online.',
    venue:'The celebration',
    location:'THE VENUE',
    directions:'View directions',
    save:'Add to calendar',
    footer:'With love and gratitude,',
    music:'Our song',
    playing:'Playing',
    pause:'Pause music',
    play:'Play music',
    language:'မြန်မာ',
    chapter:'OUR NEXT CHAPTER',
    chapterTitle:'A day made more beautiful with you',
    chapterText:'We would be honoured to celebrate this beginning surrounded by the people we love most.',
    required:'Please enter your name.'},

my:{seal:'မင်္ဂလာဖိတ်ကြားလွှာ',
    open:'ဖိတ်စာကို ဖွင့်ရန်',
    invite:'မိသားစုနှစ်ဖက်နှင့်အတူ',
    request:'ကျွန်ုပ်တို့၏ မင်္ဂလာပွဲသို့ ကြွရောက်ချီးမြှင့်ပါရန် လေးစားစွာ ဖိတ်ကြားအပ်ပါသည်။',
    date:'၂၀၂၇ ခုနှစ်၊ ဖေဖော်ဝါရီလ ၂၈ ရက်၊ တနင်္ဂနွေနေ့',
    time:'ညနေ သုံးနာရီ',
    count:'မင်္ဂလာပွဲ ကျင်းပရန်',
    units:['ရက်','နာရီ','မိနစ်','စက္ကန့်'],
    story:'ဂုဏ်ပြုထိုက်သော အချစ်ဇာတ်လမ်း',
    storyText:'မထင်မှတ်သော တွေ့ဆုံမှုလေးတစ်ခုမှ စတင်ခဲ့သော ကျွန်ုပ်တို့၏ ခရီးလမ်းသည် အချစ်ဆုံး စွန့်စားခန်းတစ်ခု ဖြစ်လာခဲ့သည်။ နေ့စဉ်အမှတ်တရလေးများမှတစ်ဆင့် တစ်ဦးနှင့်တစ်ဦး နွေးထွေးမှုကို ရှာဖွေတွေ့ရှိခဲ့ကြသည်။ ယခု နောက်ထပ်အခန်းသစ်ကို သင်တို့နှင့်အတူ စတင်လိုပါသည်။',
    gallery:'မြတ်နိုးရသော အမှတ်တရများ',
    sub:'ကျွန်ုပ်တို့၏ ဇာတ်လမ်းထဲမှ ပုံရိပ်အချို့။',
    rsvp:'ပြန်လည်အကြောင်းကြားရန်',
    rsvpSub:'သင်တို့၏ ကြွရောက်မှုသည် ကျွန်ုပ်တို့အတွက် အဖိုးမဖြတ်နိုင်ပါ။',
    name:'အမည်အပြည့်အစုံ',
    email:'အီးမေးလ်လိပ်စာ',
    attendance:'တက်ရောက်နိုင်ပါမည်လား။',
    yes:'ဝမ်းမြောက်စွာ တက်ရောက်ပါမည်',
    no:'တက်ရောက်နိုင်မည် မဟုတ်ပါ',
    guests:'ဧည့်သည်ဦးရေ',
    note:'မှတ်ချက် (ရှိပါက)',
    send:'အကြောင်းပြန်ရန်',
    thanks:'အကြောင်းပြန်ပေးသည့်အတွက် ကျေးဇူးတင်ပါသည်။',
    success:'RSVP ကို ပြင်ဆင်ပြီးပါပြီ။ အွန်လိုင်းမှ အမှန်တကယ်လက်ခံရန် form service ချိတ်ဆက်ရန် လိုအပ်ပါသည်။',
    venue:'မင်္ဂလာပွဲ အခမ်းအနား',
    location:'ကျင်းပမည့်နေရာ',
    directions:'လမ်းညွှန်ကြည့်ရန်',
    save:'ပြက္ခဒိန်တွင် မှတ်သားရန်',
    footer:'ချစ်ခြင်းမေတ္တာနှင့် ကျေးဇူးတင်ခြင်းများဖြင့်',
    music:'ကျွန်ုပ်တို့၏ သီချင်း',
    playing:'ဖွင့်နေသည်',
    pause:'သီချင်းရပ်ရန်',
    play:'သီချင်းဖွင့်ရန်',
    language:'English',
    chapter:'ကျွန်ုပ်တို့၏ နောက်အခန်းသစ်',
    chapterTitle:'သင်တို့နှင့်အတူ ပိုမိုလှပမည့်နေ့',
    chapterText:'ကျွန်ုပ်တို့ ချစ်မြတ်နိုးရသူများနှင့်အတူ ဤနေ့ထူးနေ့မြတ်ကို ဆင်နွှဲနိုင်ပါက အလွန်ဝမ်းမြောက်မိပါမည်။',
    required:'အမည်ကို ဖြည့်စွက်ပေးပါ။'}
};

const photos=[photo1, photo2, photo3, photo4];
    
function useCountdown(){
    const[now,setNow]=useState(Date.now());
    useEffect(()=>{
        const id=window.setInterval(()=>setNow(Date.now()),1000);
        return()=>clearInterval(id)
    },[]);
    return useMemo(()=>{
        const d=Math.max(0,WEDDING_DATE.getTime()-now);
        return[Math.floor(d/86400000),Math.floor(d/3600000%24),Math.floor(d/60000%60),Math.floor(d/1000%60)]
    },[now])}

function downloadCalendar(){
    const start=WEDDING_DATE.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
    const end=new Date(WEDDING_DATE.getTime()+14400000).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
    const ics=`BEGIN:VCALENDAR\nVERSION:2.0\nBEGIN:VEVENT\nUID:wedding@example.com
                \nDTSTART:${start}\nDTEND:${end}\nSUMMARY:${COUPLE.one} & ${COUPLE.two}
                 Wedding\nLOCATION:${VENUE}\nEND:VEVENT\nEND:VCALENDAR`;
    const url=URL.createObjectURL(new Blob([ics],{type:'text/calendar'}));
    const a=document.createElement('a');
    a.href=url;a.download='wedding.ics';a.click();URL.revokeObjectURL(url)
}

export default function App(){
    const[lang,setLang]=useState<Lang>('en'),
        [opened,setOpened]=useState(false),
        [music,setMusic]=useState(false),
        [photo,setPhoto]=useState<number|null>(null),
        [attend,setAttend]=useState('yes'),
        [sent,setSent]=useState(false),
        [error,setError]=useState('');
    const audio=useRef<HTMLAudioElement>(null),timer=useCountdown(),t=text[lang];

    async function toggleMusic(){
        if(!audio.current)return;
        if(music){
            audio.current.pause();
            setMusic(false)
        }else{
            try{
                await audio.current.play();
                setMusic(true)
            }catch{setMusic(false)}}}

    function submit(e:FormEvent<HTMLFormElement>){
        e.preventDefault();
        const data=new FormData(e.currentTarget);
        if(!String(data.get('name')||'').trim()){
            setError(t.required);
            return
        }
        setError('');
        setSent(true)}

    return <div className={`app ${lang==='my'?'myanmar':''}`}><audio ref={audio} src="/music.mp3" loop preload="none"/>
    <AnimatePresence>{!opened&&<motion.div className="intro" initial={{opacity:1}} exit={{opacity:0}} transition={{duration:.9}}>
        <div className="intro-bg"/>
        <div className="shade"/>
        <button className="language intro-language" onClick={()=>setLang(lang==='en'?'my':'en')}>
            <Languages size={15}/>{t.language}
        </button>
        <motion.div className="intro-center" initial={{y:30,opacity:0}} animate={{y:0,opacity:1}} transition={{delay:.2,duration:1}}>
            <p className="eyebrow">{t.seal}</p>
            <div className="envelope" role="button" tabIndex={0} onClick={()=>setOpened(true)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setOpened(true)}}}>
                <div className="letter"><small>{COUPLE.one[0]} & {COUPLE.two[0]}</small><span>{COUPLE.one}<i>&</i>{COUPLE.two}</span><small>{t.date}</small></div>
                <div className="env-back"/>
                <div className="env-left"/>
                <div className="env-right"/>
                <div className="env-front"/>
                <div className="env-flap"/>
                <div className="seal">
                    <Heart size={19} fill="currentColor"/>
                </div>
            </div>
            <h1>{COUPLE.one} <i>&</i> {COUPLE.two}</h1>
            <p className="date">{t.date}</p>
            {/* <button className="gold-button" onClick={()=>setOpened(true)}>{t.open}<ArrowRight size={16}/></button> */}
            </motion.div><small className="intro-bottom">A PROMISE OF FOREVER</small></motion.div>}
    </AnimatePresence>
    {opened&&<motion.main initial={{opacity:0}} animate={{opacity:1}}><nav className='nav'><a className="brand" href="#home">{COUPLE.one[0]} <i>&</i> {COUPLE.two[0]}</a><div><button className="language" onClick={()=>setLang(lang==='en'?'my':'en')}><Languages size={15}/>{t.language}</button><button className="round" onClick={toggleMusic} aria-label={t.play}><Music2 size={17}/></button></div></nav>
    <section className="hero" id="home">
        <div className="hero-bg"/>
        <div className="shade"/>
        <motion.div className="hero-content" initial={{y:25,opacity:0}} animate={{y:0,opacity:1}} transition={{delay:.2}}>
            <p className="eyebrow">{t.invite}</p>
            <h2>{COUPLE.one}<i> & </i>{COUPLE.two}</h2>
            <div className="ornament">— ✦ —</div>
            <p className="hero-request">{t.request}</p><p className="hero-date">{t.date}</p><p>{t.time}</p>
            <a className="scroll" href="#countdown"><span>SCROLL TO DISCOVER</span><ArrowDown size={15}/></a>
        </motion.div>
    </section>
    <section className="countdown" id="countdown">
        <p className="eyebrow dark">{t.count}</p>
        <div className="timer">
            {timer.map((v,i)=><div key={i}><strong>{String(v).padStart(2,'0')}</strong><span>{t.units[i]}</span></div>)}
        </div>
        <p><CalendarDays size={15}/>{t.date} · {t.time}</p>
    </section>
    <section className="story section">
        <div className="story-image">
            <img src={storyphoto} alt="Romantic couple"/>
        </div>
        <motion.div className="story-copy" initial={{opacity:0,y:20}} whileInView={{opacity:1,y:0}} viewport={{once:true}}>
            <p className="eyebrow">{t.story}</p>
            <h2>{t.story}</h2>
            <div className="ornament">— ✦ —</div>
            <p>{t.storyText}</p>
            <div className="signature">{COUPLE.one} <i>&</i> {COUPLE.two}</div>
        </motion.div>
    </section>
    <section className="interlude">
        <div className="shade"/>
        <div className="interlude-copy">
            <p className="eyebrow">{t.chapter}</p>
            <h2>{t.chapterTitle}</h2>
            <p>{t.chapterText}</p><Heart/>
        </div>
    </section>
    <section className="gallery section">
        <header>
            <p className="eyebrow dark">{t.gallery}</p>
            <h2>{t.gallery}</h2>
            <p>{t.sub}</p>
        </header>
        <div className="gallery-grid">
            {photos.map((src,i)=><button key={src} onClick={()=>setPhoto(i)}>
                <img src={src} alt={`Wedding memory ${i+1}`} loading="lazy"/><span>0{i+1}</span></button>)}
        </div>
    </section>
    <section className="rsvp section" id="rsvp">
        <div className="rsvp-card">
            <p className="eyebrow dark">{t.rsvp}</p>
            <h2>{t.rsvp}</h2>
            <p>{t.rsvpSub}</p>
            {sent?
                <div className="success">
                    <Check size={30}/><h3>{t.thanks}</h3><p>{t.success}</p>
                    <button onClick={()=>setSent(false)}>Edit response</button>
                </div>
                :
                <form onSubmit={submit}>
                    <label>{t.name}<input name="name" required maxLength={100} placeholder={t.name}/></label>
                    <label>{t.email}<input name="email" type="email" maxLength={150} placeholder={t.email}/></label>
                    <fieldset>
                        <legend>{t.attendance}</legend>
                        <label className="radio"><input type="radio" name="attendance" checked={attend==='yes'} onChange={()=>setAttend('yes')}/>{t.yes}</label>
                        <label className="radio"><input type="radio" name="attendance" checked={attend==='no'} onChange={()=>setAttend('no')}/>{t.no}</label>
                    </fieldset>
                    {attend==='yes'&&<label>{t.guests}<select name="guests" defaultValue="1">{[1,2,3,4,5,6].map(n=><option key={n}>{n}</option>)}</select></label>}
                    <label>{t.note}<textarea name="note" rows={3} maxLength={500} placeholder={t.note}/></label>
                    {error&&<p className="error">{error}</p>}<button className="submit" type="submit">{t.send}<ArrowRight size={16}/></button>
                </form>}
        </div>
    </section>
    <section className="venue">
        <div className="shade"/>
        <div className="venue-copy">
            <p className="eyebrow">{t.venue}</p>
            <h2>{VENUE}</h2><p><MapPin size={15}/>{t.location}</p>
            <a className="gold-button" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(VENUE)}`} target="_blank" rel="noreferrer">{t.directions}<ArrowRight size={15}/></a>
            <button className="calendar" onClick={downloadCalendar}><CalendarDays size={15}/>{t.save}</button>
        </div>
    </section>

    <footer>
        <div className="ornament">— ✦ —</div>
        <h2>{COUPLE.one} <i>&</i> {COUPLE.two}</h2>
        <p>{t.footer}</p><small>14 · 02 · 2027</small>
    </footer>
    <button className="music-pill" onClick={toggleMusic}>{music?<Pause size={15}/>:<Play size={15}/>} {music?t.pause:t.music}</button></motion.main>}
    <AnimatePresence>{photo!==null&&<motion.div className="lightbox" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={()=>setPhoto(null)}><button className="close" onClick={()=>setPhoto(null)}><X/></button><button className="arrow prev" onClick={e=>{e.stopPropagation();setPhoto((photo+photos.length-1)%photos.length)}}><ArrowLeft/></button><img src={photos[photo]} onClick={e=>e.stopPropagation()} alt="Wedding gallery enlarged"/><button className="arrow next" onClick={e=>{e.stopPropagation();setPhoto((photo+1)%photos.length)}}><ArrowRight/></button><small>{photo+1} / {photos.length}</small></motion.div>}</AnimatePresence></div>}
