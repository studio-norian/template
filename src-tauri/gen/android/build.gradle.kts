import com.android.build.api.variant.LibraryAndroidComponentsExtension
import org.jetbrains.kotlin.gradle.dsl.JvmTarget
import org.jetbrains.kotlin.gradle.dsl.KotlinAndroidProjectExtension

buildscript {
    repositories {
        google()
        mavenCentral()
    }
    dependencies {
        if (file("app/google-services.json").isFile) {
            classpath("com.google.gms:google-services:4.4.4")
        }
        classpath("com.android.tools.build:gradle:9.3.1")
        classpath("org.jetbrains.kotlin:kotlin-gradle-plugin:2.2.10")
    }
}

allprojects {
    repositories {
        google()
        mavenCentral()
    }
}

// Tauri Android libraries still declare Java 8. Keep Kotlin and javac aligned
// with the app on JDK 21 without changing the minimum Android API.
subprojects {
    pluginManager.withPlugin("com.android.library") {
        extensions.getByType<LibraryAndroidComponentsExtension>().finalizeDsl { library ->
            library.compileOptions.sourceCompatibility = JavaVersion.VERSION_17
            library.compileOptions.targetCompatibility = JavaVersion.VERSION_17
            extensions.findByType<KotlinAndroidProjectExtension>()
                ?.compilerOptions?.jvmTarget?.set(JvmTarget.JVM_17)
        }
    }
}

tasks.register("clean").configure {
    delete("build")
}

