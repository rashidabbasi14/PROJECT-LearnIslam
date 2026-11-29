import styles from "@/components/prophets/prophets.module.css";

export default function PageHeading({ title }: { title: string }) {
  return <header className={styles.pageTitleBar}><h1>{title}</h1></header>;
}
