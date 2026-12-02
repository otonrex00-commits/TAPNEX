import React, { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View, ActivityIndicator, KeyboardAvoidingView, Platform } from "react-native";
import { ArrowDownLeft, ArrowUpRight, Bell, ChevronRight, CircleHelp, CreditCard, Gift, Link2, QrCode, ShieldCheck, Smartphone, Wallet, Users, History, Settings, Globe, LogOut, Eye, EyeOff, LockKeyhole, Mail, UserRound } from "lucide-react-native";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "../lib/supabase";

const C = { bg: "#071A2B", panel: "#102A3E", panel2: "#12364B", mint: "#63E6BE", white: "#F7FBFE", muted: "#91A4B7", line: "#1B3A50" };

function AuthScreen() {
  const [mode, setMode] = useState<"login" | "signup">("signup");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit() {
    setError(""); setMessage("");
    if (!email.trim() || !password) { setError("Enter your email and password."); return; }
    if (password.length < 8) { setError("Use a password with at least 8 characters."); return; }
    if (mode === "signup" && !name.trim()) { setError("Enter your name to create an account."); return; }
    setBusy(true);
    try {
      if (mode === "signup") {
        const { data, error: authError } = await supabase.auth.signUp({
          email: email.trim().toLowerCase(),
          password,
          options: { data: { full_name: name.trim() } }
        });
        if (authError) throw authError;
        if (!data.session) setMessage("Account created. Check your email for the verification link, then return here to log in.");
        else setMessage("Your TAPNEX account is ready.");
      } else {
        const { error: authError } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
        if (authError) throw authError;
      }
    } catch (e: any) {
      setError(e?.message || "We couldn't complete that request. Please try again.");
    } finally { setBusy(false); }
  }

  return <KeyboardAvoidingView style={s.authPage} behavior={Platform.OS === "ios" ? "padding" : undefined}>
    <ScrollView contentContainerStyle={s.authContent} keyboardShouldPersistTaps="handled">
      <View style={s.authBrand}><Text style={s.brand}>TAP<Text style={{color:C.mint}}>NEX</Text></Text><Text style={s.tagline}>ONE TAP. MONEY MOVES.</Text></View>
      <View style={s.authMark}><Wallet color={C.mint} size={27}/></View>
      <Text style={s.authEyebrow}>YOUR MONEY, CONNECTED</Text>
      <Text style={s.authTitle}>{mode === "signup" ? "Create your account" : "Welcome back"}</Text>
      <Text style={s.authSub}>{mode === "signup" ? "Set up your TAPNEX profile to get started." : "Log in securely to continue to TAPNEX."}</Text>
      <View style={s.authTabs}>
        <TouchableOpacity onPress={() => {setMode("login");setError("");setMessage("");}} style={[s.authTab,mode==="login"&&s.authTabActive]}><Text style={[s.authTabText,mode==="login"&&s.authTabTextActive]}>Log in</Text></TouchableOpacity>
        <TouchableOpacity onPress={() => {setMode("signup");setError("");setMessage("");}} style={[s.authTab,mode==="signup"&&s.authTabActive]}><Text style={[s.authTabText,mode==="signup"&&s.authTabTextActive]}>Create account</Text></TouchableOpacity>
      </View>
      {mode === "signup" && <View style={s.fieldWrap}><Text style={s.fieldLabel}>FULL NAME</Text><View style={s.field}><UserRound color={C.muted} size={18}/><TextInput value={name} onChangeText={setName} placeholder="Your name" placeholderTextColor="#71889A" autoCapitalize="words" style={s.input}/></View></View>}
      <View style={s.fieldWrap}><Text style={s.fieldLabel}>EMAIL ADDRESS</Text><View style={s.field}><Mail color={C.muted} size={18}/><TextInput value={email} onChangeText={setEmail} placeholder="you@example.com" placeholderTextColor="#71889A" autoCapitalize="none" keyboardType="email-address" autoComplete="email" style={s.input}/></View></View>
      <View style={s.fieldWrap}><Text style={s.fieldLabel}>PASSWORD</Text><View style={s.field}><LockKeyhole color={C.muted} size={18}/><TextInput value={password} onChangeText={setPassword} placeholder="At least 8 characters" placeholderTextColor="#71889A" secureTextEntry={!showPassword} autoComplete={mode==="signup"?"new-password":"current-password"} style={s.input}/><TouchableOpacity onPress={()=>setShowPassword(!showPassword)} accessibilityLabel={showPassword?"Hide password":"Show password"}>{showPassword?<EyeOff color={C.muted} size={18}/>:<Eye color={C.muted} size={18}/>}</TouchableOpacity></View></View>
      {!!error && <View style={s.errorBox}><Text style={s.errorText}>{error}</Text></View>}
      {!!message && <View style={s.successBox}><Text style={s.successText}>{message}</Text></View>}
      <TouchableOpacity style={[s.primaryButton,busy&&{opacity:0.65}]} onPress={submit} disabled={busy} activeOpacity={0.85}>{busy?<ActivityIndicator color={C.bg}/>:<Text style={s.primaryButtonText}>{mode==="signup"?"Create TAPNEX account":"Log in securely"}</Text>}</TouchableOpacity>
      <Text style={s.authFoot}><ShieldCheck color={C.mint} size={14}/> Your password is securely handled by Supabase Authentication.</Text>
      <Text style={s.authLegal}>TAPNEX preview · No real money transfers are enabled yet.</Text>
    </ScrollView>
  </KeyboardAvoidingView>;
}

function Action({ icon, label }: { icon: React.ReactNode; label: string }) {
  return <TouchableOpacity style={s.action} activeOpacity={0.82}><View style={s.actionIcon}>{icon}</View><Text style={s.actionLabel}>{label}</Text></TouchableOpacity>;
}
function Feature({ icon, title, copy }: { icon: React.ReactNode; title: string; copy: string }) {
  return <TouchableOpacity style={s.feature} activeOpacity={0.8}><View style={s.featureIcon}>{icon}</View><View style={s.featureCopy}><Text style={s.featureTitle}>{title}</Text><Text style={s.featureText}>{copy}</Text></View><ChevronRight color={C.muted} size={19}/></TouchableOpacity>;
}

function HomeScreen({ session }: { session: Session }) {
  const [signingOut, setSigningOut] = useState(false);
  const email = session.user.email || "TAPNEX user";
  const displayName = (session.user.user_metadata?.full_name as string) || email.split("@")[0];
  async function logout() {
    setSigningOut(true);
    const { error } = await supabase.auth.signOut();
    if (error) { setSigningOut(false); return; }
  }
  return <ScrollView style={s.page} contentContainerStyle={s.content}>
    <View style={s.header}><View><Text style={s.brand}>TAP<Text style={{color:C.mint}}>NEX</Text></Text><Text style={s.tagline}>ONE TAP. MONEY MOVES.</Text></View><TouchableOpacity style={s.logoutButton} onPress={logout} disabled={signingOut}><LogOut color={C.white} size={17}/><Text style={s.logoutText}>{signingOut?"Signing out":"Log out"}</Text></TouchableOpacity></View>
    <View style={s.welcome}><Text style={s.eyebrow}>YOUR PERSONAL SPACE</Text><Text style={s.greeting}>Welcome, {displayName}</Text><Text style={s.sub}>{email} · Move money, pay businesses and manage your everyday spending.</Text></View>
    <View style={s.balanceCard}><View style={s.balanceTop}><View style={s.balanceLabel}><Wallet color={C.mint} size={17}/><Text style={s.balanceCaption}>PERSONAL WALLET</Text></View><View style={s.preview}><Text style={s.previewText}>DEMO PREVIEW</Text></View></View><Text style={s.balance}>₦ 0.00</Text><Text style={s.balanceNote}>Demo balance · No funds are held here</Text><View style={s.cardFooter}><Text style={s.cardFoot}>NGN · NIGERIA</Text><View style={s.protected}><ShieldCheck color={C.mint} size={15}/><Text style={s.protectedText}>Security-first</Text></View></View></View>
    <View style={s.sectionHead}><Text style={s.sectionTitle}>Move with TAPNEX</Text><Text style={s.link}>Preview</Text></View>
    <View style={s.actions}><Action icon={<ArrowUpRight color={C.bg} size={22}/>} label="Send"/><Action icon={<QrCode color={C.bg} size={22}/>} label="Scan & Pay"/><Action icon={<Smartphone color={C.bg} size={22}/>} label="Tap to Pay"/><Action icon={<CreditCard color={C.bg} size={22}/>} label="My TAPNEX"/></View>
    <TouchableOpacity style={s.switchCard} activeOpacity={0.85}><View style={s.switchIcon}><Globe color={C.mint} size={22}/></View><View style={{flex:1}}><Text style={s.switchTitle}>Switch to TAPNEX Business</Text><Text style={s.switchText}>Manage your shop, accept payments and track sales.</Text></View><ChevronRight color={C.muted}/></TouchableOpacity>
    <View style={s.sectionHead}><Text style={s.sectionTitle}>More ways to move</Text></View>
    <Feature icon={<Users color={C.mint} size={21}/>} title="Request & split money" copy="Request a payment or share a bill with friends."/>
    <Feature icon={<Link2 color={C.mint} size={21}/>} title="Payment links" copy="Create a shareable link for someone to pay you."/>
    <Feature icon={<Gift color={C.mint} size={21}/>} title="Rewards & loyalty" copy="Discover rewards and merchant-funded offers."/>
    <Feature icon={<History color={C.mint} size={21}/>} title="Transactions & receipts" copy="Your payment history, references and receipts."/>
    <View style={s.activityHead}><Text style={s.sectionTitle}>Recent activity</Text><Text style={s.link}>Preview</Text></View>
    <View style={s.empty}><View style={s.emptyIcon}><ArrowDownLeft color={C.muted} size={22}/></View><Text style={s.emptyTitle}>Your activity starts here</Text><Text style={s.emptyText}>Confirmed transfers and purchases will appear here after payment services are connected.</Text></View>
    <Feature icon={<ShieldCheck color={C.mint} size={20}/>} title="Privacy & security" copy="PIN, biometrics, trusted devices and alerts."/>
    <Feature icon={<Settings color={C.mint} size={20}/>} title="Account settings" copy="Profile, preferences, limits and support."/>
    <View style={s.notice}><CircleHelp color={C.mint} size={17}/><Text style={s.noticeText}>TAPNEX is currently a prototype. Payment, wallet, NFC and rewards actions are previews only. No real money moves.</Text></View>
    <Text style={s.version}>SIGNED IN · {email.toUpperCase()} · v0.3</Text>
  </ScrollView>;
}

export default function Index() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    supabase.auth.getSession().then(({data}) => {setSession(data.session);setLoading(false);});
    const {data:{subscription}} = supabase.auth.onAuthStateChange((_event, nextSession) => setSession(nextSession));
    return () => subscription.unsubscribe();
  }, []);
  if (loading) return <View style={s.loading}><ActivityIndicator color={C.mint} size="large"/><Text style={s.loadingText}>Opening your secure TAPNEX session…</Text></View>;
  return session ? <HomeScreen session={session}/> : <AuthScreen/>;
}

const s = StyleSheet.create({
 page:{flex:1,backgroundColor:C.bg},content:{paddingHorizontal:21,paddingTop:58,paddingBottom:42},
 loading:{flex:1,backgroundColor:C.bg,alignItems:"center",justifyContent:"center",gap:14},loadingText:{color:C.muted,fontSize:12},
 authPage:{flex:1,backgroundColor:C.bg},authContent:{paddingHorizontal:25,paddingTop:62,paddingBottom:40,maxWidth:520,width:"100%",alignSelf:"center"},
 authBrand:{marginBottom:43},authMark:{width:58,height:58,borderRadius:19,backgroundColor:C.panel2,alignItems:"center",justifyContent:"center",marginBottom:22,borderWidth:1,borderColor:"#28546B"},authEyebrow:{color:C.mint,fontSize:10,fontWeight:"800",letterSpacing:1.6},authTitle:{color:C.white,fontSize:29,fontWeight:"800",marginTop:9},authSub:{color:C.muted,fontSize:13,lineHeight:20,marginTop:8,marginBottom:25},
 authTabs:{flexDirection:"row",backgroundColor:C.panel,borderRadius:13,padding:4,marginBottom:24},authTab:{flex:1,paddingVertical:12,alignItems:"center",borderRadius:10},authTabActive:{backgroundColor:C.panel2,borderWidth:1,borderColor:"#28546B"},authTabText:{color:C.muted,fontSize:12,fontWeight:"700"},authTabTextActive:{color:C.white},
 fieldWrap:{marginBottom:17},fieldLabel:{color:"#B6C9D5",fontSize:9,fontWeight:"800",letterSpacing:1.2,marginBottom:8},field:{height:54,backgroundColor:C.panel,borderWidth:1,borderColor:C.line,borderRadius:13,paddingHorizontal:14,flexDirection:"row",alignItems:"center",gap:11},input:{flex:1,color:C.white,fontSize:14,paddingVertical:0,outlineStyle:"none" as any},
 primaryButton:{height:54,backgroundColor:C.mint,borderRadius:14,alignItems:"center",justifyContent:"center",marginTop:8},primaryButtonText:{color:C.bg,fontSize:14,fontWeight:"900"},errorBox:{backgroundColor:"#4A202A",borderColor:"#87404C",borderWidth:1,borderRadius:11,padding:12,marginBottom:12},errorText:{color:"#FFD2D8",fontSize:12,lineHeight:18},successBox:{backgroundColor:"#153D39",borderColor:"#286354",borderWidth:1,borderRadius:11,padding:12,marginBottom:12},successText:{color:"#B8F4DF",fontSize:12,lineHeight:18},authFoot:{color:C.muted,fontSize:10,lineHeight:16,marginTop:20,flexDirection:"row",textAlign:"center"},authLegal:{color:"#60798B",fontSize:9,textAlign:"center",marginTop:30},
 header:{flexDirection:"row",justifyContent:"space-between",alignItems:"center"},brand:{color:C.white,fontSize:27,fontWeight:"900",letterSpacing:1.5},tagline:{color:C.muted,fontSize:9,marginTop:4,letterSpacing:1.7,fontWeight:"700"},logoutButton:{height:42,paddingHorizontal:13,borderRadius:13,backgroundColor:C.panel,flexDirection:"row",alignItems:"center",gap:8},logoutText:{color:C.white,fontSize:11,fontWeight:"700"},
 welcome:{marginTop:34,marginBottom:21},eyebrow:{color:C.mint,fontSize:9,fontWeight:"800",letterSpacing:1.7},greeting:{color:C.white,fontSize:25,fontWeight:"800",marginTop:8},sub:{color:C.muted,fontSize:11,marginTop:7,lineHeight:18,maxWidth:330},
 balanceCard:{backgroundColor:C.panel2,borderRadius:24,padding:20,borderWidth:1,borderColor:"#28546B"},balanceTop:{flexDirection:"row",alignItems:"center",justifyContent:"space-between"},balanceLabel:{flexDirection:"row",alignItems:"center",gap:8},balanceCaption:{color:"#C5D8E5",fontSize:9,fontWeight:"800",letterSpacing:1.2},preview:{backgroundColor:"#244A5D",paddingHorizontal:9,paddingVertical:5,borderRadius:8},previewText:{color:C.mint,fontSize:8,fontWeight:"900",letterSpacing:0.8},balance:{color:C.white,fontSize:35,fontWeight:"800",marginTop:20},balanceNote:{color:"#A9C0CE",fontSize:10,marginTop:4},cardFooter:{borderTopWidth:1,borderTopColor:"#31566B",marginTop:20,paddingTop:13,flexDirection:"row",justifyContent:"space-between",alignItems:"center"},cardFoot:{color:"#C5D8E5",fontSize:9,fontWeight:"700",letterSpacing:1},protected:{flexDirection:"row",alignItems:"center",gap:5},protectedText:{color:C.mint,fontSize:9,fontWeight:"700"},
 sectionHead:{flexDirection:"row",justifyContent:"space-between",alignItems:"center",marginTop:27,marginBottom:15},sectionTitle:{color:C.white,fontSize:15,fontWeight:"800"},link:{color:C.mint,fontSize:10,fontWeight:"700"},actions:{flexDirection:"row",justifyContent:"space-between",marginBottom:21},action:{alignItems:"center",width:"23%"},actionIcon:{width:53,height:53,borderRadius:18,backgroundColor:C.mint,alignItems:"center",justifyContent:"center"},actionLabel:{color:"#DCE8EF",fontSize:10,fontWeight:"700",marginTop:8},
 switchCard:{backgroundColor:"#123C49",borderRadius:17,padding:14,flexDirection:"row",alignItems:"center",gap:12,borderWidth:1,borderColor:"#286354"},switchIcon:{width:43,height:43,borderRadius:14,backgroundColor:"#1A4A50",alignItems:"center",justifyContent:"center"},switchTitle:{color:C.white,fontSize:12,fontWeight:"800"},switchText:{color:"#AFC7D1",fontSize:10,lineHeight:15,marginTop:4},
 feature:{backgroundColor:C.panel,borderRadius:16,padding:13,flexDirection:"row",alignItems:"center",marginBottom:9,borderWidth:1,borderColor:C.line},featureIcon:{width:41,height:41,borderRadius:13,backgroundColor:"#1B4052",alignItems:"center",justifyContent:"center"},featureCopy:{flex:1,marginLeft:11,marginRight:7},featureTitle:{color:C.white,fontSize:12,fontWeight:"700"},featureText:{color:C.muted,fontSize:10,marginTop:4,lineHeight:14},
 activityHead:{flexDirection:"row",justifyContent:"space-between",alignItems:"center",marginTop:20,marginBottom:13},empty:{backgroundColor:C.panel,borderRadius:17,alignItems:"center",padding:22,borderWidth:1,borderColor:C.line},emptyIcon:{width:43,height:43,borderRadius:14,backgroundColor:"#1B4052",alignItems:"center",justifyContent:"center"},emptyTitle:{color:C.white,fontSize:12,fontWeight:"700",marginTop:10},emptyText:{color:C.muted,fontSize:10,textAlign:"center",lineHeight:16,marginTop:5,maxWidth:260},notice:{flexDirection:"row",alignItems:"flex-start",backgroundColor:C.panel,borderRadius:13,padding:12,marginTop:17,gap:9},noticeText:{flex:1,color:"#B6C9D5",fontSize:9,lineHeight:15},version:{color:"#60798B",fontSize:8,textAlign:"center",letterSpacing:1,marginTop:22}
});