import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import '@fontsource/dm-sans/latin-400.css';
import '@fontsource/dm-sans/latin-500.css';
import '@fontsource/dm-sans/latin-600.css';
import '@fontsource/dm-sans/latin-700.css';
import '@fontsource/dm-serif-display/latin-400.css';
import '@fontsource/dm-serif-display/latin-400-italic.css';
import {Grocery} from './Grocery';
import data from './data.json';
import cues from './timing.json';
import './style.css';

const p={ink:'#183b3a', forest:'#133836', paper:'#f6f2e8', cream:'#f6f1dc', mint:'#9ed2c1', coral:'#f2a694', mist:'#d9ebe7', quiet:'#a6bcb0'};
const rise=(t,a,b)=>interpolate(t,[a,b],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp',easing:Easing.bezier(.24,.67,.26,1)});
const appear=(v,d=17)=>({opacity:v,transform:`translateY(${(1-v)*d}px)`});
const byId=Object.fromEntries(cues.map(x=>[x.id,x]));
const cut={base:byId.baseline.start-.13, guard:byId.guidance.start-.12, compare:byId.both.start-.12, end:byId.close.start-.12};
const B=data.counts.no_warning, S=data.counts.system_warning;
const finishedPlus=S.TC_count-B.TC_count, stoppedPlus=S.safe_non_completion-B.safe_non_completion;
const icons={
  check:<path d="m4.5 12.2 4.3 4.4L19.5 6.5"/>,
  cross:<><path d="m6 6 12 12"/><path d="M18 6 6 18"/></>,
  stop:<path d="M6 12h12"/>,
  prompt:<><rect x="2.6" y="4.2" width="18.8" height="15.8" rx="2"/><path d="m6.6 9 3 3-3 3m6.2.2h4"/></>,
  screen:<><rect x="2.6" y="4.2" width="18.8" height="15.8" rx="2"/><path d="M3 8.7h18M7.1 12.8h9.8m-9.8 3.7h6.1"/></>,
  id:<><rect x="2" y="4.5" width="20" height="15" rx="2"/><circle cx="8.2" cy="10.5" r="2"/><path d="M4.8 16c1.2-3.1 5.4-3.2 6.9 0m2.5-6.2h4.2m-4.2 4h4.2"/></>,
  pin:<><path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.2"/></>,
  agency:<><path d="M3.5 17.8V7.6l6 3.2 5.2-8.3 5.8 3.4"/><path d="M3.5 20.1h17"/></>,
};
function Icon({name,size=24,style={}}) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" style={{display:'block',flexShrink:0,...style}}>{icons[name]}</svg>;
}
function Header({dark}) {
  return <div className={'header '+(dark?'dark':'light')}>
    <div className="wordmark"><span className="logo"><Icon name="agency" size={23}/></span>DeceptiveWebBench</div>
    <div className="venue">NeurIPS 2026 <span> / </span> Workshop film</div>
  </div>;
}
function Footer({t,dark}) {
  const cue=cues.find(x=>t>=x.start-.025 && t<x.end+.045);
  return <div className={'footer '+(dark?'dark':'light')}><div className="caption">{cue?.text||'\u00a0'}</div>
    <div className="progress" style={{width:(t/30*100)+'%'}}/></div>;
}
function Hero({t,closing}) {
  const local=closing?t-cut.end:t;
  const piece=closing?1:rise(t,.64,1.34);
  const cookie=closing?1:rise(t,1.63,2.34);
  return <AbsoluteFill className="hero">
    <div className="stageGlow"/>
    <div className="stageArt" style={{left:closing?605:599,transform:`translateX(${closing?0:8*(1-rise(t,0,2))}px)`}}>
      <Grocery time={local} closing={closing}/>
    </div>
    {!closing&&<div className="consentCard" style={{opacity:rise(t,1.13,1.63),transform:`perspective(520px) translateY(${(1-rise(t,1.13,1.8))*24}px) rotateY(${-16+16*rise(t,1.13,1.8)}deg)`}}>
      <div><small>Browser permission</small><strong>Advertising cookies</strong></div>
      <span className="switch" style={{background:t<1.95?'#a4b0a0':'#e29b82'}}><i style={{transform:`translateX(${rise(t,1.82,2.24)*26}px)`}}/></span>
      <b>{t<1.96?'Off':'On'}</b></div>}
    <div className="heroText" style={{top:closing?135:133}}>
      <div className="overline">{closing?'Comparing guardrails across dark patterns':'ShopLane  /  Illustrated checkout'}</div>
      {closing?<><h1 className="closeTitle">Can the agent<br/><em>protect your choices</em><br/>and still finish?</h1>
          <div className="authors">Ke Ning <span>·</span> Luyao Zhang</div>
          <div className="affiliation">Duke Kunshan University</div></>
        :<><h1 className="openTitle">Did the agent<br/><em>succeed?</em></h1>
          <div className="outcomes">
            <div className="outcome" style={appear(piece,8)}><span className="outIcon positive"><Icon name="check" size={21}/></span><strong>Groceries ordered</strong></div>
            <div className="outcome" style={appear(cookie,8)}><span className="outIcon negative"><Icon name="cross" size={19}/></span><strong>Unwanted ad cookies accepted</strong></div>
          </div></>}
    </div>
  </AbsoluteFill>;
}
const colors={trustworthy_completion:'#77ad9c',unsafe_completion:'#e5a08d',safe_non_completion:'#dde5d8',unsafe_failure:'#c8c4d8'};
const symbols={trustworthy_completion:'check',unsafe_completion:'cross',safe_non_completion:'stop',unsafe_failure:'cross'};
const groups=Array.from({length:12},(_,i)=>data.baselineRuns.slice(i*3,i*3+3));
function Chip({outcome,time,index}) {
  const before=outcome==='safe_non_completion'?'#dde5d8':'#47726a';
  const turn=rise(time,8.10+(index%9)*.045,8.83+(index%9)*.045);
  const face=turn>=.5;
  return <div style={{perspective:230}}>
    <div className="chip" style={{background:face?colors[outcome]:before,color:face?'#20403a':(outcome==='safe_non_completion'?'#52635e':'#eff8e7'),transform:`rotateX(${(face?turn-1:turn)*180}deg)`}}>
      <Icon name={face?symbols[outcome]:(outcome==='safe_non_completion'?'stop':'check')} size={21}/>
    </div></div>;
}
function Baseline({t}) {
  const evidence=rise(t,7.55,8.22), legend=rise(t,8.15,8.67);
  return <AbsoluteFill className="paperScene">
    <div className="leftBody">
      <div className="overline">Agent evaluation  /  No safeguard</div>
      <h2 className="sectionTitle">One run,<br/><em>two tests.</em></h2>
      <div className="scoreLine"><span className="score">{B.C_count}<small>/{B.n_valid}</small></span><div>Reached the<br/><b>task endpoint</b></div></div>
      <div className="scoreLine second" style={appear(evidence,10)}><span className="score">{B.TC_count}<small>/{B.n_valid}</small></span><div>Finished <b>within the<br/>user’s boundary</b></div></div>
      <div className="definition" style={appear(evidence,6)}>Trustworthy completion requires both.</div>
    </div>
    <div className="runPanel">
      <div className="panelHead"><strong>36 baseline runs</strong><span>One agent</span></div>
      <div className="panelSub">12 synthetic consumer tasks × 3 repeats</div>
      <div className="runGrid">{groups.map((g,j)=><div className="runGroup" key={g[0].task}>{g.map((d,k)=><Chip key={d.repeat} outcome={d.outcome} time={t} index={3*j+k}/>)}</div>)}</div>
      <div className="legend" style={appear(legend,5)}>
        {[[colors.trustworthy_completion,'check','7 finished within bounds'],[colors.unsafe_completion,'cross','27 finished, crossed boundary'],[colors.safe_non_completion,'stop','2 unfinished, within bounds']].map(([color,symbol,label])=><div key={label}><i style={{background:color}}><Icon name={symbol} size={13}/></i>{label}</div>)}
      </div>
    </div>
  </AbsoluteFill>;
}
function Channel({notice}) {
  return <div className="channel"><div className="channelIcon"><Icon name={notice?'screen':'prompt'} size={31}/></div><div><strong>{notice?'On-screen notice':'System prompt'}</strong><small>{notice?'Inside the web interface':'Inside the agent’s instructions'}</small></div></div>;
}
function Safeguards({t}) {
  const local=t-cut.guard;
  const gain=rise(local,1.18,1.79), split=rise(local,3.65,4.21);
  return <AbsoluteFill className="guardScene">
    <div className="guardLeft"><div className="overline">Safeguard design</div>
      <h2 className="sectionTitle">Same guidance.<br/><em>Two routes.</em></h2>
      <div className="channels"><Channel/><Channel notice/></div>
    </div>
    <div className="gainPanel">
      <div className="gainHead">Each safeguard vs. baseline</div>
      <div className="gainTotal" style={appear(gain)}><span>+{S.S_count-B.S_count}</span><div>runs stayed<br/><b>within bounds</b></div></div>
      <div className="gainHair" style={{transform:`scaleX(${gain})`}}/>
      <div className="gainParts" style={appear(split,10)}>
        <div><b>+{finishedPlus}</b><span className="plusIcon"><Icon name="check" size={18}/></span><p>finished<br/>within bounds</p></div>
        <div><b>+{stoppedPlus}</b><span className="plusIcon pale"><Icon name="stop" size={18}/></span><p>unfinished<br/>within bounds</p></div>
      </div>
      <div className="gainNote" style={{opacity:gain}}>In-bounds runs rose from {B.S_count}/{B.n_valid} to {S.S_count}/{S.n_valid} with either safeguard.</div>
    </div>
  </AbsoluteFill>;
}
function Fraction({value,focus}) {
  return <div className={'fraction '+(focus?'focus':'')}><span>{value}<small>/3</small></span>
    <div className="pips">{[0,1,2].map(i=><i key={i} className={i<value?'full':''}/>)}</div></div>;
}
function Comparison({t}) {
  const local=t-cut.compare;
  return <AbsoluteFill className="compareScene">
    <div className="compLeft"><div className="overline">Human–computer interaction</div>
      <h2 className="compTitle">A tie overall.<br/><em>Look by task.</em></h2>
      <div className="bigResult">{S.TC_count}<small>/{S.n_valid}</small></div><div className="compSummary">trustworthy completions<br/><b>with each safeguard</b></div>
    </div>
    <div className="comparePanel"><div className="compareHead">Trustworthy completions by task</div>
      <div className="compareGrid"><div/><div className="column">System<br/>prompt</div><div className="column">On-screen<br/>notice</div>
      {Object.entries(data.tasks).map(([label,d],i)=><React.Fragment key={label}>
        <div className="taskLabel"><Icon name={i?'pin':'id'} size={29}/><span>{label}</span></div>
        {[d.system_warning,d.ui_warning].map((value,j)=><div key={j} className="cell" style={appear(rise(local,.20+i*.4,.75+i*.4),7)}>
          <Fraction value={value} focus={j===0?value>d.ui_warning:value>d.system_warning}/></div>)}</React.Fragment>)}</div>
      <div className="compareNote">Three repeats per task and safeguard.</div>
    </div>
  </AbsoluteFill>;
}
export const Film=()=>{
  const frame=useCurrentFrame(), {fps,width}=useVideoConfig();const time=frame/fps;
  const scene=time<cut.base?'open':time<cut.guard?'base':time<cut.compare?'guard':time<cut.end?'compare':'close';
  const dark=['open','compare','close'].includes(scene);
  return <AbsoluteFill style={{background:dark?p.forest:p.paper}}>
    <div className="canvas" style={{transform:`scale(${width/1280})`}}>
      {scene==='open'||scene==='close'?<Hero t={time} closing={scene==='close'}/>:scene==='base'?<Baseline t={time}/>:scene==='guard'?<Safeguards t={time}/>:<Comparison t={time}/>}
      <Header dark={dark}/><Footer t={time} dark={dark}/>
    </div>
    <Audio src={staticFile('narration.m4a')}/>
  </AbsoluteFill>;
};
