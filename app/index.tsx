import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { ArrowDownLeft, ArrowUpRight, Bell, ChevronRight, CircleHelp, CreditCard, QrCode, ShieldCheck, Smartphone, Wallet } from "lucide-react-native";

const navy = "#071A2B";
const mint = "#63E6BE";
const muted = "#91A4B7";

function Action({ icon, label }: { icon: React.ReactNode; label: string }) {
  return <TouchableOpacity style={styles.action} activeOpacity={0.8}><View style={styles.actionIcon}>{icon}</View><Text style={styles.actionLabel}>{label}</Text></TouchableOpacity>;
}

export default function HomeScreen() {
  return <ScrollView style={styles.page} contentContainerStyle={styles.content}>
    <View style={styles.header}><View><Text style={styles.brand}>TAP<Text style={{color:mint}}>NEX</Text></Text><Text style={styles.tagline}>One Tap. Money Moves.</Text></View><TouchableOpacity style={styles.bell}><Bell color="#EAF3FA" size={20}/></TouchableOpacity></View>
    <View style={styles.welcome}><Text style={styles.eyebrow}>YOUR MONEY, IN MOTION</Text><Text style={styles.greeting}>Good day 👋</Text><Text style={styles.subGreeting}>Welcome to a simpler way to pay and transfer.</Text></View>
    <View style={styles.balanceCard}><View style={styles.balanceTop}><View style={styles.balanceLabel}><Wallet color={mint} size={17}/><Text style={styles.balanceCaption}>TAPNEX WALLET</Text></View><View style={styles.demoBadge}><Text style={styles.demoText}>PREVIEW</Text></View></View><Text style={styles.balance}>₦ 0.00</Text><Text style={styles.balanceNote}>Your available balance will appear here</Text><View style={styles.cardFooter}><Text style={styles.cardFootText}>NGN · Nigeria</Text><ShieldCheck color={mint} size={18}/></View></View>
    <Text style={styles.sectionTitle}>Quick actions</Text><View style={styles.actions}><Action icon={<ArrowUpRight color={navy} size={22}/>} label="Send"/><Action icon={<QrCode color={navy} size={22}/>} label="Scan & Pay"/><Action icon={<Smartphone color={navy} size={22}/>} label="Tap to Pay"/><Action icon={<CreditCard color={navy} size={22}/>} label="My TAPNEX"/></View>
    <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>Get started</Text><Text style={styles.smallLink}>Explore</Text></View>
    <TouchableOpacity style={styles.feature}><View style={styles.featureIcon}><QrCode color={mint} size={23}/></View><View style={styles.featureCopy}><Text style={styles.featureTitle}>Your first payment</Text><Text style={styles.featureText}>See how secure QR and tap payments will work.</Text></View><ChevronRight color={muted} size={20}/></TouchableOpacity>
    <TouchableOpacity style={styles.feature}><View style={styles.featureIcon}><ShieldCheck color={mint} size={23}/></View><View style={styles.featureCopy}><Text style={styles.featureTitle}>Security comes first</Text><Text style={styles.featureText}>Every payment requires your approval.</Text></View><ChevronRight color={muted} size={20}/></TouchableOpacity>
    <View style={styles.activityHeader}><Text style={styles.sectionTitle}>Recent activity</Text><Text style={styles.smallLink}>See all</Text></View>
    <View style={styles.empty}><View style={styles.emptyIcon}><ArrowDownLeft color={muted} size={22}/></View><Text style={styles.emptyTitle}>Nothing here yet</Text><Text style={styles.emptyText}>Your payment history will show here after you start using TAPNEX.</Text></View>
    <View style={styles.notice}><CircleHelp color={mint} size={17}/><Text style={styles.noticeText}>This is an early preview. No real funds are stored or transferred in this prototype.</Text></View>
    <Text style={styles.version}>TAPNEX · EARLY ACCESS PREVIEW · v0.1.0</Text>
  </ScrollView>;
}

const styles = StyleSheet.create({
  page:{flex:1,backgroundColor:navy},content:{paddingHorizontal:22,paddingTop:62,paddingBottom:42},
  header:{flexDirection:"row",justifyContent:"space-between",alignItems:"center"},brand:{color:"#FFFFFF",fontSize:27,fontWeight:"900",letterSpacing:1.5},tagline:{color:muted,fontSize:11,marginTop:2,letterSpacing:0.6},bell:{width:42,height:42,borderRadius:15,backgroundColor:"#122B40",alignItems:"center",justifyContent:"center"},
  welcome:{marginTop:38,marginBottom:22},eyebrow:{color:mint,fontSize:10,fontWeight:"800",letterSpacing:1.7},greeting:{color:"#FFFFFF",fontSize:27,fontWeight:"800",marginTop:9},subGreeting:{color:muted,fontSize:13,marginTop:7,lineHeight:19},
  balanceCard:{backgroundColor:"#10334A",borderRadius:24,padding:21,borderWidth:1,borderColor:"#24516A"},balanceTop:{flexDirection:"row",alignItems:"center",justifyContent:"space-between"},balanceLabel:{flexDirection:"row",alignItems:"center",gap:8},balanceCaption:{color:"#C5D8E5",fontSize:10,fontWeight:"800",letterSpacing:1.2},demoBadge:{backgroundColor:"#214B5B",paddingHorizontal:9,paddingVertical:5,borderRadius:8},demoText:{color:mint,fontSize:9,fontWeight:"800",letterSpacing:0.8},balance:{color:"#FFFFFF",fontSize:34,fontWeight:"800",marginTop:22},balanceNote:{color:"#A9C0CE",fontSize:11,marginTop:4},cardFooter:{borderTopWidth:1,borderTopColor:"#2B5368",marginTop:22,paddingTop:14,flexDirection:"row",justifyContent:"space-between"},cardFootText:{color:"#C5D8E5",fontSize:11,fontWeight:"600"},
  sectionTitle:{color:"#FFFFFF",fontSize:16,fontWeight:"800"},actions:{flexDirection:"row",justifyContent:"space-between",marginTop:17,marginBottom:30},action:{alignItems:"center",width:"23%"},actionIcon:{width:54,height:54,borderRadius:18,backgroundColor:mint,alignItems:"center",justifyContent:"center"},actionLabel:{color:"#DCE8EF",fontSize:11,fontWeight:"600",marginTop:9},
  sectionHeader:{flexDirection:"row",alignItems:"center",justifyContent:"space-between",marginBottom:14},smallLink:{color:mint,fontSize:11,fontWeight:"700"},feature:{backgroundColor:"#102A3E",borderRadius:17,padding:14,flexDirection:"row",alignItems:"center",marginBottom:10,borderWidth:1,borderColor:"#1B3A50"},featureIcon:{width:43,height:43,borderRadius:14,backgroundColor:"#1B4052",alignItems:"center",justifyContent:"center"},featureCopy:{flex:1,marginLeft:12,marginRight:8},featureTitle:{color:"#FFFFFF",fontSize:13,fontWeight:"700"},featureText:{color:muted,fontSize:10,marginTop:5,lineHeight:15},
  activityHeader:{flexDirection:"row",justifyContent:"space-between",alignItems:"center",marginTop:22,marginBottom:13},empty:{backgroundColor:"#102A3E",borderRadius:18,alignItems:"center",padding:23,borderWidth:1,borderColor:"#1B3A50"},emptyIcon:{width:44,height:44,borderRadius:15,backgroundColor:"#1B4052",alignItems:"center",justifyContent:"center"},emptyTitle:{color:"#FFFFFF",fontSize:13,fontWeight:"700",marginTop:11},emptyText:{color:muted,fontSize:11,textAlign:"center",lineHeight:17,marginTop:6,maxWidth:250},notice:{flexDirection:"row",alignItems:"flex-start",backgroundColor:"#102A3E",borderRadius:13,padding:13,marginTop:18,gap:9},noticeText:{flex:1,color:"#B6C9D5",fontSize:10,lineHeight:16},version:{color:"#60798B",fontSize:9,textAlign:"center",letterSpacing:1,marginTop:24}
});