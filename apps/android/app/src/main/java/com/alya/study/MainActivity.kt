package com.alya.study
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
private val Midnight=Color(0xFF0B1422)
private val Panel=Color(0xFF14263B)
private val Ice=Color(0xFFB9DFF8)
private val Muted=Color(0xFF91A5BB)
class MainActivity:ComponentActivity(){
 override fun onCreate(savedInstanceState:Bundle?){super.onCreate(savedInstanceState);setContent{AlyaStudyApp()}}
}
@Composable fun AlyaStudyApp(){
 MaterialTheme(colorScheme=darkColorScheme(background=Midnight,surface=Panel,primary=Ice,onBackground=Color(0xFFEDF5FF),onSurface=Color(0xFFEDF5FF))){
  Surface(Modifier.fillMaxSize(),color=Midnight){
   Column(Modifier.fillMaxSize().padding(20.dp)){
    Text("❄  ALYA STUDY",color=Ice,fontWeight=FontWeight.ExtraBold,letterSpacing=3.sp)
    Spacer(Modifier.height(28.dp))
    Text("YOUR PERSONAL LEARNING SPACE",fontSize=11.sp,color=Muted)
    Text("Make every study session count.",fontSize=25.sp,fontWeight=FontWeight.Bold)
    Spacer(Modifier.height(22.dp))
    Card(colors=CardDefaults.cardColors(containerColor=Panel),shape=RoundedCornerShape(20.dp)){
     Column(Modifier.fillMaxWidth().padding(20.dp)){
      Text("YOUR STUDY COMPANION",color=Ice,fontSize=10.sp,letterSpacing=2.sp)
      Spacer(Modifier.height(8.dp));Text("Alya",fontSize=24.sp,fontWeight=FontWeight.Bold)
      Text("Your Ice Princess study companion",color=Muted,fontSize=12.sp)
      Spacer(Modifier.height(14.dp));Text("Companion artwork slot",color=Ice.copy(alpha=.7f),fontSize=11.sp)
     }
    }
    Spacer(Modifier.height(24.dp));Text("YOUR LEARNING TOOLS",color=Muted,fontSize=10.sp,letterSpacing=2.sp)
    Spacer(Modifier.height(12.dp))
    val tools=listOf("AI Tutor","Learning paths","Quizzes & flashcards","Study workspace","Study planner","Progress")
    LazyVerticalGrid(columns=GridCells.Fixed(2),verticalArrangement=Arrangement.spacedBy(10.dp),horizontalArrangement=Arrangement.spacedBy(10.dp)){
     items(tools){item->Card(colors=CardDefaults.cardColors(containerColor=Panel),shape=RoundedCornerShape(14.dp)){
      Box(Modifier.fillMaxWidth().height(92.dp).padding(14.dp),contentAlignment=Alignment.CenterStart){Text(item,color=Color(0xFFEDF5FF),fontWeight=FontWeight.SemiBold,fontSize=13.sp)}
     }}
    }
   }
  }
 }
}
