(function () {
  'use strict';
  var base = new URL('../', document.currentScript.src);
  var csrf = '', member = null, optIn = null;
  function url(path) { return new URL(path, base).href; }
  function call(action, data, keepalive) {
    var options = {credentials:'same-origin',cache:'no-store',headers:{Accept:'application/json'}};
    if (data) {
      options.method='POST';options.headers['Content-Type']='application/json';
      options.body=JSON.stringify(Object.assign({},data,{csrfToken:csrf}));
      options.keepalive=!!keepalive;
    }
    return fetch(url('php/worker-quiz.php?action='+encodeURIComponent(action)),options).then(async function(r) {
      var body=await r.json().catch(function(){return {};});
      if(!r.ok)throw Error(body.error||'Der deinem Konto zugeordnete Test ist nicht verfügbar.');
      if(body.csrfToken)csrf=body.csrfToken;
      return body;
    });
  }
  function node(tag,text) {var e=document.createElement(tag);if(text)e.textContent=text;return e;}
  function accountBox() {
    var box=node('div');box.className='jst-quiz-account';
    var label=node('label');optIn=node('input');optIn.type='checkbox';optIn.disabled=true;
    label.append(optIn,node('span','Test im Konto speichern. Antworten werden serverseitig geprüft; das Ergebnis bleibt standardmäßig privat.'));
    box.append(label);
    var state=node('p','Konto wird geprüft …');box.append(state);
    var link=node('a','Anmelden / eigene Ergebnisse');link.href=url('testergebnisse.html?country='+(location.pathname.toLowerCase().includes('/de/')?'DE':'AT'));
    link.target='_blank';link.rel='noopener';box.append(link);
    function refresh() { return call('status').then(function(status) {
      member=status.authenticated===true?status:null;
      optIn.disabled=!member;
      if(!member)optIn.checked=false;
      state.textContent=member?'Angemeldet: '+status.firstName+'. In deinem Profil erscheinen nur ausdrücklich freigegebene Ergebnisse.':
        'Melde dich an, um Ergebnisse zu speichern. Du kannst weiterhin anonym üben.';
    }).catch(function(error) {state.textContent=error.message+' Anonymes Üben bleibt möglich.';}); }
    refresh();
    function onFocus() {
      if(!box.isConnected){window.removeEventListener('focus',onFocus);return;}
      refresh();
    }
    window.addEventListener('focus',onFocus);
    return box;
  }
  function selected() {return !!(member&&optIn&&optIn.checked);}
  function createSession(config) {
    var state={status:'ready',count:35,index:0,remainingMs:18000,correct:null,percent:null,feedback:null,question:null};
    var synced=performance.now(),networkDebt=0,busy=false,terminal=false,id='';
    function snapshot() {
      var s=Object.assign({},state),age=performance.now()-synced;
      if(s.status==='active'||s.status==='feedback')s.remainingMs=Math.max(0,s.remainingMs-age-networkDebt);
      if(s.status==='feedback')s.canNext=age>=s.feedbackRemainingMs+25;
      s.serverSaved=s.status==='finished';s.busy=busy;
      return s;
    }
    function emit() {config.onChange(snapshot());}
    function invalidate(reason) {
      if(terminal)return snapshot();
      terminal=true;state={status:'invalid',reason:reason,count:35,index:state.index,correct:null,percent:null,answered:null,feedback:null,question:null};
      emit();
      if(id)call('invalidate',{attemptId:id},true).catch(function(){});
      return snapshot();
    }
    function request(action,data) {
      if(busy||terminal)return;
      busy=true;var began=performance.now();emit();
      call(action,Object.assign({attemptId:id},data)).then(function(response) {
        if(response.attemptId)id=response.attemptId;
        if(terminal) {if(id)call('invalidate',{attemptId:id},true).catch(function(){});return;}
        state=response;synced=performance.now();networkDebt=synced-began;
        if(state.status==='finished'||state.status==='invalid')terminal=true;
      }).catch(function(){invalidate('network');}).finally(function(){busy=false;emit();});
    }
    return {
      start:function(){request('start',{category:config.category});},
      snapshot:snapshot,
      answer:function(option) {
        if(state.status!=='active'||busy||terminal)return;
        request('answer',{questionId:state.question.id,optionIndex:state.question.options.indexOf(option)});
      },
      next:function(){if(state.status==='feedback'&&snapshot().canNext)request('next');},
      tick:function() {
        if(terminal)return snapshot();
        var s=snapshot();
        if(s.finalAnswer&&s.canNext&&!busy)request('finish');
        else if((s.status==='active'||s.status==='feedback')&&!s.finalAnswer&&s.remainingMs<=0)invalidate('timeout');
        return snapshot();
      },
      invalidate:invalidate
    };
  }
  window.SzakmesterQuizAccount=Object.freeze({accountBox:accountBox,selected:selected,createSession:createSession,
    publish:function(id,visible){return call('visibility',{attemptId:id,visible:visible});},
    resultsUrl:url('testergebnisse.html?country='+(location.pathname.toLowerCase().includes('/de/')?'DE':'AT'))});
}());
