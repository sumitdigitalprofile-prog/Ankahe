import { Link, useParams } from 'react-router-dom'
import { Empty, Heading } from '../components/UI'

const documents = {
  privacy: { title: 'Privacy', sections: [
    ['Your account', 'Ankahe stores your email, a password hash, and the profile details you choose to provide. Your email is used for sign-in and account recovery. Your public profile shows your display name, username, picture, and biography.'],
    ['Reading and writing', 'Published poems, comments, and following relationships are public. Your bookmarks are visible only to you. Reports are available to authorized moderators. The session cookie keeps you signed in.'],
    ['Deleting your account', 'Use Account settings to remove your account and associated poems, comments, bookmarks, and follows. Copies that other readers already downloaded or shared may still exist outside Ankahe.'],
  ] },
  terms: { title: 'Terms of use', sections: [
    ['Your writing', 'You retain ownership of your work. By publishing, you give Ankahe permission to store and display that work for the service. Enabling postcards also gives readers permission to reproduce selected lines in attributed postcards.'],
    ['Rights and attribution', 'Publish only your own writing. Keep attribution intact when sharing a postcard. To report a rights issue, use Report poem and include enough detail for a moderator to find the source.'],
    ['Moderation', 'Ankahe may hide material or restrict accounts that violate the Community Guidelines or other people’s rights.'],
  ] },
  guidelines: { title: 'Community Guidelines', sections: [
    ['Respect other writers', 'Respond to the work without targeting the person. Harassment, threats, spam, and impersonation can lead to removal or suspension.'],
    ['Respect the work', 'Credit writers and sources when discussing existing literature. Only submit original work through the writing editor.'],
    ['Flag problems', 'Use the report option on a poem, comment, or writer profile. Give moderators specific context and include a source link for copyright complaints.'],
  ] },
}

export function Policies() {
  const { document } = useParams()
  const policy = document && Object.hasOwn(documents, document) ? documents[document as keyof typeof documents] : null
  if (!policy) return <Empty title="Document not found"><Link to="/">Return home</Link></Empty>
  return <><Heading title={policy.title} /><article className="panel policy">
    {policy.sections.map(([name, text]) => <section key={name}><h2>{name}</h2><p>{text}</p></section>)}
  </article></>
}
