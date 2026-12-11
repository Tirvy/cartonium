<template>
    <v-main>
        <v-container>
            <v-row>
                <v-col>
                    <div>
                        <div ref="quillToolbar"></div>
                        <div ref="quillElem"></div>
                    </div>
                </v-col>
            </v-row>
            <v-row>
                <v-col>
                    <v-btn :loading="loaders.save" @click="saveToDatabase">
                        {{ $t('common.save') }}
                    </v-btn>
                </v-col>

            </v-row>
        </v-container>
    </v-main>

    <v-snackbar v-model="snackbar" multi-line>
        {{ snackbarText }}

        <template v-slot:actions>
            <v-btn color="red" variant="text" @click="snackbar = false">
                Close
            </v-btn>
        </template>
    </v-snackbar>
</template>

<script setup lang="ts">
import Quill from 'quill';
import type { Club, ClubInfo, Loaders } from '#shared/types/frontend';


const quillElem = ref<HTMLInputElement | null>(null);
const quillToolbar = ref<HTMLInputElement | null>(null);
const { t } = useI18n();

//todo: set real type
let quill: any = null;

let quillInitialValue: any = false;


onMounted(() => {
    const toolbarOptions = [
        ['bold', 'italic', 'underline', 'strike'],        // toggled buttons
        ['blockquote', 'code-block'],
        ['link', 'image', 'video', 'formula'],

        [{ 'header': 1 }, { 'header': 2 }],               // custom button values
        [{ 'list': 'ordered' }, { 'list': 'bullet' }, { 'list': 'check' }],
        [{ 'script': 'sub' }, { 'script': 'super' }],      // superscript/subscript
        [{ 'indent': '-1' }, { 'indent': '+1' }],          // outdent/indent
        [{ 'direction': 'rtl' }],                         // text direction

        [{ 'size': ['small', false, 'large', 'huge'] }],  // custom dropdown
        [{ 'header': [1, 2, 3, 4, 5, 6, false] }],

        [{ 'color': [] }, { 'background': [] }],          // dropdown with defaults from theme
        [{ 'font': [] }],
        [{ 'align': [] }],

        ['clean']                                         // remove formatting button
    ];

    if (quillElem.value) {
        quill = new Quill(quillElem.value, {
            modules: {
                toolbar: toolbarOptions
            },
            theme: 'snow'
        });
        quill.setContents(quillInitialValue);
    }
})

const quillHtml = computed(() => {
    if (quill) {
        return quill.getSemanticHTML()
    }
    return '';
});
const currentClub: Ref<Club> = useState('club');
const loaders: Ref<Loaders> = ref({
    save: false
});
const snackbar = ref(false);
const snackbarText = ref('');
getInitialValues();

async function getInitialValues() {
    try {
        const data = await $fetch<ClubInfo>('/api/db/club-info', {
            query: {
                clubid: currentClub.value.id,
            }
        });
        quillInitialValue = data.textDelta;
    } catch {
        quillInitialValue = false;
    }
    if (quill) {
        quill.setContents(quillInitialValue);
    }
}

async function saveToDatabase() {
    if (!quill) {
        return;
    }
    loaders.value.save = true;
    const ret: any = await $fetch('/api/db/club-info', {
        method: "POST",
        body: {
            club_id: currentClub.value.id,
            text_html: quill.getSemanticHTML(),
            text_delta: quill.getContents(),
        }
    });
    loaders.value.save = false;

    snackbarText.value = t('information.saved');
    snackbar.value = true;
}

</script>

<style scoped lang="css">
:deep(.ql-editor) {
    min-height: 200px;
}

:deep(.ql-toolbar.ql-snow) {
    border-top-left-radius: 5px;
    border-top-right-radius: 5px;
}

:deep(.ql-container.ql-snow) {
    border-bottom-left-radius: 5px;
    border-bottom-right-radius: 5px;
}
</style>

<style>
@import "quill/dist/quill.core.css";
@import "quill/dist/quill.snow.css";
</style>