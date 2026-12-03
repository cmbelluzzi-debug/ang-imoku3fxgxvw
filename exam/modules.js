/* Exam preparation module registry. To add a module: create exam/<id>/index.html (copy ielts-technology-1), write exam/<id>/module.js
   (window.ANGOLON_MODULE = {...}, see ielts-technology-1/module.js for the schema) and add one entry here. exam/runtime.js renders it.
   Modules are original practice material, not official exams and not affiliated with any exam body. Teacher keys never go in this folder. */
window.ANGOLON_EXAM_MODULES = [
  {id:'ielts-technology-1', path:'exam/ielts-technology-1/', status:'available', family:'IELTS-style',
   title:{en:'IELTS-style practice, Module 1: Learning with technology', hu:'IELTS-stílusú gyakorlás, 1. modul: Tanulás technológiával'},
   desc:{en:'Vocabulary, speaking, writing, reading and a teacher-read listening task. Original material for independent practice. Not an official IELTS test.', hu:'Szókincs, beszéd, írás, olvasás és tanár által felolvasott hallási feladat. Eredeti anyag önálló gyakorláshoz. Nem hivatalos IELTS-teszt.'}}
];
